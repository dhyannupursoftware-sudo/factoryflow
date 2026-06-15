<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\GeneratePayrollRequest;
use App\Http\Resources\PayrollResource;
use App\Models\Payroll;
use App\Repositories\PayrollRepository;
use App\Repositories\EmployeeRepository;
use App\Services\PayrollService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PayrollController extends Controller
{
    public function __construct(
        protected PayrollService $payrollService,
        protected PayrollRepository $payrollRepository,
        protected EmployeeRepository $employeeRepository
    ) {}

    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['search', 'month', 'department']);
        $records = $this->payrollRepository->paginate(15, $filters);

        return response()->json([
            'success' => true,
            'data' => PayrollResource::collection($records->items()),
            'meta' => [
                'current_page' => $records->currentPage(),
                'last_page' => $records->lastPage(),
                'per_page' => $records->perPage(),
                'total' => $records->total()
            ]
        ]);
    }

    public function generate(GeneratePayrollRequest $request): JsonResponse
    {
        $user = $request->user();
        
        $payroll = $this->payrollService->generatePayroll(
            $request->validated('employee_id'),
            $request->validated('month'),
            (float) $request->input('bonus', 0.00),
            $user->id
        );

        $payroll->load(['employee.shift', 'generator']);

        return response()->json([
            'success' => true,
            'message' => 'Payroll generated successfully.',
            'data' => new PayrollResource($payroll)
        ], 210);
    }

    public function getMyPayroll(Request $request): JsonResponse
    {
        $user = $request->user();
        $employee = $this->employeeRepository->findByUserId($user->id);

        if (!$employee) {
            return response()->json([
                'success' => false,
                'message' => 'Employee profile not found.'
            ], 404);
        }

        $records = $this->payrollRepository->getForEmployee($employee->id);

        return response()->json([
            'success' => true,
            'data' => PayrollResource::collection($records)
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $payroll = $this->payrollRepository->findById($id);

        if (!$payroll) {
            return response()->json([
                'success' => false,
                'message' => 'Payroll record not found.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => new PayrollResource($payroll)
        ]);
    }
}
