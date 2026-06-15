<?php

namespace App\Services;

use App\Models\Attendance;
use App\Models\Employee;
use App\Repositories\AttendanceRepository;
use App\Repositories\EmployeeRepository;
use Carbon\Carbon;
use Illuminate\Validation\ValidationException;

class AttendanceService
{
    public function __construct(
        protected AttendanceRepository $attendanceRepository,
        protected EmployeeRepository $employeeRepository,
        protected ActivityLogService $logService
    ) {}

    public function processScan(string $employeeCode): Attendance
    {
        $employee = $this->employeeRepository->findByCode($employeeCode);

        if (!$employee) {
            throw ValidationException::withMessages([
                'employee_code' => ['Employee not found with code: ' . $employeeCode],
            ]);
        }

        if ($employee->status !== 'Active') {
            throw ValidationException::withMessages([
                'employee_code' => ['This employee profile is inactive.'],
            ]);
        }

        $today = Carbon::today()->toDateString();
        $attendance = $this->attendanceRepository->findByEmployeeAndDate($employee->id, $today);

        if (!$attendance) {
            // No record today -> Check-In
            return $this->checkIn($employee);
        } elseif ($attendance->check_in && !$attendance->check_out) {
            // Checked in but not checked out -> Check-Out
            return $this->checkOut($employee, $attendance);
        } else {
            throw ValidationException::withMessages([
                'employee_code' => ['Employee has already checked in and out for today.'],
            ]);
        }
    }

    public function checkIn(Employee $employee): Attendance
    {
        $shift = $employee->shift;
        if (!$shift) {
            throw ValidationException::withMessages([
                'shift' => ['Employee has no assigned shift.'],
            ]);
        }

        $now = Carbon::now();
        $today = Carbon::today()->toDateString();

        // Parse times relative to today
        $startTime = Carbon::parse($today . ' ' . $shift->start_time);
        $lateAfterTime = Carbon::parse($today . ' ' . $shift->late_after);

        $status = 'Present';
        $lateMinutes = 0;

        if ($now->greaterThan($lateAfterTime)) {
            $status = 'Late';
            $lateMinutes = abs($now->diffInMinutes($startTime));
        }

        $attendance = $this->attendanceRepository->create([
            'employee_id' => $employee->id,
            'date' => $today,
            'check_in' => $now->toTimeString(),
            'status' => $status,
            'late_minutes' => $lateMinutes,
            'overtime_hours' => 0.00
        ]);

        $this->logService->log("Employee checked in: {$employee->name} (Code: {$employee->employee_code}) at {$now->toTimeString()} ({$status})");

        return $attendance;
    }

    public function checkOut(Employee $employee, Attendance $attendance): Attendance
    {
        $shift = $employee->shift;
        $now = Carbon::now();
        $today = Carbon::today()->toDateString();

        // Calculate overtime if check out is after overtime_after
        $endTime = Carbon::parse($today . ' ' . $shift->end_time);
        $overtimeAfterTime = Carbon::parse($today . ' ' . $shift->overtime_after);

        $overtimeHours = 0.00;
        if ($now->greaterThan($overtimeAfterTime)) {
            // Overtime is calculated against standard end_time
            $overtimeDiffSeconds = abs($now->diffInSeconds($endTime));
            $overtimeHours = round($overtimeDiffSeconds / 3600, 2);
        }

        $attendance = $this->attendanceRepository->update($attendance, [
            'check_out' => $now->toTimeString(),
            'overtime_hours' => $overtimeHours
        ]);

        $this->logService->log("Employee checked out: {$employee->name} (Code: {$employee->employee_code}) at {$now->toTimeString()} (OT Hours: {$overtimeHours})");

        return $attendance;
    }
}
