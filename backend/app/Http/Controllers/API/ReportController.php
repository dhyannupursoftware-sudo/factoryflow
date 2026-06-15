<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\Attendance;
use App\Models\Payroll;
use App\Repositories\PayrollRepository;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function __construct(
        protected PayrollRepository $payrollRepository
    ) {}

    public function getDashboardStats(): JsonResponse
    {
        $today = Carbon::today()->toDateString();
        
        $totalEmployees = Employee::where('status', 'Active')->count();
        
        // Attendance counts for today
        $attendanceToday = Attendance::where('date', $today)->get();
        $presentToday = $attendanceToday->whereIn('status', ['Present', 'Late'])->count();
        $lateToday = $attendanceToday->where('status', 'Late')->count();
        $leaveToday = $attendanceToday->where('status', 'Leave')->count();
        $absentToday = max(0, $totalEmployees - $presentToday - $leaveToday);
        
        // Monthly statistics (Current Month)
        $currentMonth = Carbon::now()->format('Y-m');
        $monthlyPayrollStats = $this->payrollRepository->getStatsForMonth($currentMonth);

        // Average attendance rate (excluding weekends, standard month count)
        // We'll query total check-ins in the last 30 days divided by active capacity
        $thirtyDaysAgo = Carbon::now()->subDays(30)->toDateString();
        $totalAttendanceLast30Days = Attendance::where('date', '>=', $thirtyDaysAgo)
            ->whereIn('status', ['Present', 'Late'])
            ->count();
            
        // Calculate days processed in active logs (approximate excluding Sundays)
        $daysCount = 0;
        $tempDate = Carbon::now()->subDays(30);
        while ($tempDate->lte(Carbon::now())) {
            if ($tempDate->dayOfWeek !== Carbon::SUNDAY) {
                $daysCount++;
            }
            $tempDate->addDay();
        }
        $expectedMaxAttendance = $totalEmployees * max(1, $daysCount);
        $attendanceRate = $expectedMaxAttendance > 0 
            ? round(($totalAttendanceLast30Days / $expectedMaxAttendance) * 100, 1) 
            : 100;

        return response()->json([
            'success' => true,
            'data' => [
                'total_employees' => $totalEmployees,
                'today_present' => $presentToday,
                'today_late' => $lateToday,
                'today_absent' => $absentToday,
                'today_leave' => $leaveToday,
                'attendance_rate' => $attendanceRate,
                'payroll_expense' => $monthlyPayrollStats['total_expense'] ?? 0.00,
                'employees_paid' => $monthlyPayrollStats['employees_paid'] ?? 0
            ]
        ]);
    }

    public function getAttendanceReport(Request $request): JsonResponse
    {
        $month = $request->query('month', Carbon::today()->format('Y-m'));

        // Group by employee and aggregate their counts
        $report = Employee::where('status', 'Active')
            ->with(['attendances' => function ($query) use ($month) {
                $query->where('date', 'like', "{$month}%");
            }])
            ->get()
            ->map(function ($employee) {
                $attendances = $employee->attendances;
                return [
                    'employee_id' => $employee->id,
                    'employee_code' => $employee->employee_code,
                    'name' => $employee->name,
                    'department' => $employee->department,
                    'present' => $attendances->where('status', 'Present')->count(),
                    'late' => $attendances->where('status', 'Late')->count(),
                    'absent' => $attendances->where('status', 'Absent')->count(),
                    'leave' => $attendances->where('status', 'Leave')->count(),
                    'total_late_minutes' => $attendances->sum('late_minutes'),
                    'total_ot_hours' => $attendances->sum('overtime_hours'),
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $report
        ]);
    }

    public function getPayrollReport(Request $request): JsonResponse
    {
        $month = $request->query('month', Carbon::today()->format('Y-m'));
        $records = Payroll::where('month', $month)->with('employee')->get();

        return response()->json([
            'success' => true,
            'data' => $records->map(function ($record) {
                return [
                    'id' => $record->id,
                    'employee_code' => $record->employee->employee_code,
                    'name' => $record->employee->name,
                    'department' => $record->employee->department,
                    'month' => $record->month,
                    'basic_salary' => (float) $record->basic_salary,
                    'overtime_amount' => (float) $record->overtime_amount,
                    'deductions' => (float) $record->deductions,
                    'bonus' => (float) $record->bonus,
                    'final_salary' => (float) $record->final_salary
                ];
            })
        ]);
    }

    public function getChartData(): JsonResponse
    {
        // 1. Monthly Payroll Cost (Last 6 Months)
        $payrollStats = Payroll::select(
            'month',
            DB::raw('SUM(final_salary) as cost'),
            DB::raw('SUM(overtime_amount) as overtime')
        )
        ->groupBy('month')
        ->orderBy('month', 'desc')
        ->limit(6)
        ->get()
        ->reverse()
        ->values();

        // 2. Department-wise Headcount & Average Wage
        $departmentStats = Employee::select(
            'department',
            DB::raw('COUNT(*) as count'),
            DB::raw('AVG(salary) as avg_salary')
        )
        ->where('status', 'Active')
        ->groupBy('department')
        ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'payroll_trend' => $payrollStats,
                'department_stats' => $departmentStats
            ]
        ]);
    }
}
