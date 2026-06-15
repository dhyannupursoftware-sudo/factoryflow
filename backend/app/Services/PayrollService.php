<?php

namespace App\Services;

use App\Models\Employee;
use App\Models\Payroll;
use App\Repositories\PayrollRepository;
use App\Repositories\AttendanceRepository;
use App\Repositories\LeaveRepository;
use Carbon\Carbon;
use Illuminate\Validation\ValidationException;

class PayrollService
{
    public function __construct(
        protected PayrollRepository $payrollRepository,
        protected AttendanceRepository $attendanceRepository,
        protected LeaveRepository $leaveRepository,
        protected ActivityLogService $logService
    ) {}

    public function generatePayroll(int $employeeId, string $month, float $bonus = 0, int $generatedBy = 1): Payroll
    {
        $employee = Employee::find($employeeId);
        if (!$employee) {
            throw ValidationException::withMessages([
                'employee_id' => ['Employee not found.'],
            ]);
        }

        // Check if payroll already generated for this month
        $existing = $this->payrollRepository->findByEmployeeAndMonth($employeeId, $month);
        if ($existing) {
            throw ValidationException::withMessages([
                'month' => ["Payroll for {$employee->name} in month {$month} has already been generated."],
            ]);
        }

        $basicSalary = (float) $employee->salary;
        
        // Let's determine dates for the month
        $startOfMonth = Carbon::parse($month . '-01')->startOfMonth();
        $endOfMonth = Carbon::parse($month . '-01')->endOfMonth();
        
        // We'll limit check to today if we are processing the current month
        $today = Carbon::today();
        $calculationEnd = $endOfMonth->greaterThan($today) ? $today : $endOfMonth;

        // Fetch attendance records and leaves for the month
        $attendanceRecords = $this->attendanceRepository->getForEmployee($employeeId, $month);
        $approvedLeaves = $this->leaveRepository->getApprovedLeavesInDateRange($employeeId, $startOfMonth->toDateString(), $calculationEnd->toDateString());

        // 1. Calculate Overtime and Late Minutes from logged attendance
        $totalOvertimeHours = 0;
        $totalLateMinutes = 0;
        $lateOccurrences = 0;

        foreach ($attendanceRecords as $record) {
            if ($record->status === 'Late') {
                $totalLateMinutes += $record->late_minutes;
                $lateOccurrences++;
            }
            $totalOvertimeHours += (float) $record->overtime_hours;
        }

        // 2. Determine Absent/Unpaid Days by checking each calendar day (excluding Sundays)
        $unpaidDays = 0;
        $tempDate = $startOfMonth->copy();
        
        while ($tempDate->lte($calculationEnd)) {
            // Skip check if before joining date
            if ($tempDate->lessThan(Carbon::parse($employee->joining_date))) {
                $tempDate->addDay();
                continue;
            }

            // Skip Sundays as standard weekly off
            if ($tempDate->dayOfWeek === Carbon::SUNDAY) {
                $tempDate->addDay();
                continue;
            }

            $dateStr = $tempDate->toDateString();
            $record = $attendanceRecords->firstWhere('date', $tempDate);

            if ($record) {
                if ($record->status === 'Absent') {
                    $unpaidDays++;
                } elseif ($record->status === 'Leave') {
                    // Check if the leave was unpaid
                    $leave = $approvedLeaves->first(function ($l) use ($dateStr) {
                        return Carbon::parse($dateStr)->between(Carbon::parse($l->from_date), Carbon::parse($l->to_date));
                    });
                    if ($leave && $leave->leave_type === 'Unpaid') {
                        $unpaidDays++;
                    }
                }
            } else {
                // No attendance record exists for this working day
                // Check if there is an approved leave
                $leave = $approvedLeaves->first(function ($l) use ($dateStr) {
                    return Carbon::parse($dateStr)->between(Carbon::parse($l->from_date), Carbon::parse($l->to_date));
                });

                if ($leave) {
                    if ($leave->leave_type === 'Unpaid') {
                        $unpaidDays++;
                    }
                } else {
                    // No attendance and no leave -> Absent
                    $unpaidDays++;
                }
            }

            $tempDate->addDay();
        }

        // 3. Compute Rates
        // Accounting convention: 30 days/month, 8 hours/day = 240 standard hours
        $dailyRate = $basicSalary / 30;
        $hourlyRate = $basicSalary / 240;
        $overtimeRate = $hourlyRate * 1.5;

        // 4. Calculations
        $overtimeAmount = $totalOvertimeHours * $overtimeRate;
        
        // Deductions = (Unpaid days * daily wage) + (Late minutes * $0.10) + (Late occurrences * $5.00)
        $unpaidDeduction = $unpaidDays * $dailyRate;
        $lateDeduction = ($totalLateMinutes * 0.10) + ($lateOccurrences * 5.00);
        $totalDeductions = $unpaidDeduction + $lateDeduction;

        $finalSalary = $basicSalary + $overtimeAmount + $bonus - $totalDeductions;
        if ($finalSalary < 0) {
            $finalSalary = 0;
        }

        // Round all numbers to 2 decimal places
        $payroll = $this->payrollRepository->create([
            'employee_id' => $employeeId,
            'month' => $month,
            'basic_salary' => round($basicSalary, 2),
            'overtime_amount' => round($overtimeAmount, 2),
            'deductions' => round($totalDeductions, 2),
            'bonus' => round($bonus, 2),
            'final_salary' => round($finalSalary, 2),
            'generated_by' => $generatedBy
        ]);

        $this->logService->log("Payroll generated: Employee: {$employee->name}, Month: {$month}, Final Salary: {$payroll->final_salary}", $generatedBy);

        return $payroll;
    }
}
