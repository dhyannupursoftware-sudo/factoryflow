<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\ApplyLeaveRequest;
use App\Http\Resources\LeaveResource;
use App\Models\Leave;
use App\Repositories\LeaveRepository;
use App\Repositories\EmployeeRepository;
use App\Services\LeaveService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class LeaveController extends Controller
{
    public function __construct(
        protected LeaveService $leaveService,
        protected LeaveRepository $leaveRepository,
        protected EmployeeRepository $employeeRepository
    ) {}

    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['search', 'status', 'leave_type']);
        $leaves = $this->leaveRepository->paginate(15, $filters);

        return response()->json([
            'success' => true,
            'data' => LeaveResource::collection($leaves->items()),
            'meta' => [
                'current_page' => $leaves->currentPage(),
                'last_page' => $leaves->lastPage(),
                'per_page' => $leaves->perPage(),
                'total' => $leaves->total()
            ]
        ]);
    }

    public function store(ApplyLeaveRequest $request): JsonResponse
    {
        $data = $request->validated();
        $user = $request->user();

        // If employee role, they can only apply for themselves
        if ($user->role === 'Employee') {
            $employee = $this->employeeRepository->findByUserId($user->id);
            if (!$employee) {
                return response()->json([
                    'success' => false,
                    'message' => 'Employee profile not found.'
                ], 404);
            }
            $data['employee_id'] = $employee->id;
        } else {
            // Admin or HR must specify an employee_id
            if (empty($data['employee_id'])) {
                throw ValidationException::withMessages([
                    'employee_id' => ['Employee ID is required.'],
                ]);
            }
        }

        $leave = $this->leaveService->applyLeave($data);
        $leave->load('employee');

        return response()->json([
            'success' => true,
            'message' => 'Leave application submitted successfully.',
            'data' => new LeaveResource($leave)
        ], 210);
    }

    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'status' => ['required', 'string', 'in:Approved,Rejected']
        ]);

        $leave = $this->leaveService->updateStatus($id, $request->input('status'));
        $leave->load('employee');

        return response()->json([
            'success' => true,
            'message' => "Leave request has been {$leave->status}.",
            'data' => new LeaveResource($leave)
        ]);
    }

    public function getMyLeaves(Request $request): JsonResponse
    {
        $user = $request->user();
        $employee = $this->employeeRepository->findByUserId($user->id);

        if (!$employee) {
            return response()->json([
                'success' => false,
                'message' => 'Employee profile not found.'
            ], 404);
        }

        $leaves = $this->leaveRepository->getForEmployee($employee->id);

        return response()->json([
            'success' => true,
            'data' => LeaveResource::collection($leaves)
        ]);
    }
}
