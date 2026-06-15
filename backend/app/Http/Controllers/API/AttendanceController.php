<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\ScanAttendanceRequest;
use App\Http\Resources\AttendanceResource;
use App\Repositories\AttendanceRepository;
use App\Repositories\EmployeeRepository;
use App\Services\AttendanceService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AttendanceController extends Controller
{
    public function __construct(
        protected AttendanceService $attendanceService,
        protected AttendanceRepository $attendanceRepository,
        protected EmployeeRepository $employeeRepository
    ) {}

    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['search', 'date', 'from_date', 'to_date', 'department', 'status']);
        $records = $this->attendanceRepository->paginate(15, $filters);

        return response()->json([
            'success' => true,
            'data' => AttendanceResource::collection($records->items()),
            'meta' => [
                'current_page' => $records->currentPage(),
                'last_page' => $records->lastPage(),
                'per_page' => $records->perPage(),
                'total' => $records->total()
            ]
        ]);
    }

    public function scan(ScanAttendanceRequest $request): JsonResponse
    {
        $attendance = $this->attendanceService->processScan(
            $request->validated('employee_code')
        );
        $attendance->load('employee.shift');

        $action = $attendance->check_out ? 'Checked Out' : 'Checked In';

        return response()->json([
            'success' => true,
            'message' => "Successfully {$action} employee: {$attendance->employee->name}.",
            'data' => new AttendanceResource($attendance)
        ]);
    }

    public function getMyAttendance(Request $request): JsonResponse
    {
        $user = $request->user();
        $employee = $this->employeeRepository->findByUserId($user->id);

        if (!$employee) {
            return response()->json([
                'success' => false,
                'message' => 'Employee profile not found.'
            ], 404);
        }

        $month = $request->query('month', Carbon::today()->format('Y-m'));
        $records = $this->attendanceRepository->getForEmployee($employee->id, $month);

        return response()->json([
            'success' => true,
            'data' => AttendanceResource::collection($records)
        ]);
    }

    public function getTodayStats(): JsonResponse
    {
        $today = Carbon::today()->toDateString();
        $stats = $this->attendanceRepository->getStatsForDate($today);
        
        // Count total active employees
        $totalActive = $this->employeeRepository->all(['status' => 'Active'])->count();
        
        // Absent count is active employees minus those checked in (Present/Late) and those on approved leave
        $stats['absent'] = max(0, $totalActive - $stats['present'] - $stats['leave']);

        return response()->json([
            'success' => true,
            'data' => array_merge($stats, [
                'total_employees' => $totalActive
            ])
        ]);
    }
}
