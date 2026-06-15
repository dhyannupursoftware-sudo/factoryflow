<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEmployeeRequest;
use App\Http\Resources\EmployeeResource;
use App\Models\Employee;
use App\Models\User;
use App\Repositories\EmployeeRepository;
use App\Services\ActivityLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class EmployeeController extends Controller
{
    public function __construct(
        protected EmployeeRepository $employeeRepository,
        protected ActivityLogService $logService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['search', 'department', 'status']);
        $employees = $this->employeeRepository->paginate(15, $filters);

        return response()->json([
            'success' => true,
            'data' => EmployeeResource::collection($employees->items()),
            'meta' => [
                'current_page' => $employees->currentPage(),
                'last_page' => $employees->lastPage(),
                'per_page' => $employees->perPage(),
                'total' => $employees->total()
            ]
        ]);
    }

    public function store(StoreEmployeeRequest $request): JsonResponse
    {
        $data = $request->validated();
        
        // Handle photo upload if present as base64
        if (!empty($data['photo']) && str_starts_with($data['photo'], 'data:image')) {
            $data['photo'] = $this->saveBase64Image($data['photo']);
        }

        // Auto-provision a login account if requested
        if (!empty($data['create_user_account']) && !empty($data['password'])) {
            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => Hash::make($data['password']),
                'role' => $data['role'] ?? 'Employee',
                'is_active' => true,
            ]);
            $data['user_id'] = $user->id;
        }

        $employee = $this->employeeRepository->create($data);
        $employee->load('shift');

        $this->logService->log("Created employee profile: {$employee->name} (Code: {$employee->employee_code})");

        return response()->json([
            'success' => true,
            'message' => 'Employee created successfully.',
            'data' => new EmployeeResource($employee)
        ], 210); // 210 Created
    }

    public function show(int $id): JsonResponse
    {
        $employee = $this->employeeRepository->findById($id);

        if (!$employee) {
            return response()->json([
                'success' => false,
                'message' => 'Employee not found.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => new EmployeeResource($employee)
        ]);
    }

    public function update(StoreEmployeeRequest $request, int $id): JsonResponse
    {
        $employee = $this->employeeRepository->findById($id);

        if (!$employee) {
            return response()->json([
                'success' => false,
                'message' => 'Employee not found.'
            ], 404);
        }

        $data = $request->validated();

        // Handle photo upload if present as base64
        if (!empty($data['photo']) && str_starts_with($data['photo'], 'data:image')) {
            // Delete old photo if it exists
            if ($employee->photo) {
                $this->deleteStoredImage($employee->photo);
            }
            $data['photo'] = $this->saveBase64Image($data['photo']);
        }

        // If status changed to Inactive, deactivate their associated login account too!
        if (isset($data['status']) && $data['status'] === 'Inactive' && $employee->user_id) {
            $user = User::find($employee->user_id);
            if ($user) {
                $user->update(['is_active' => false]);
                $user->tokens()->delete(); // Log them out immediately
            }
        }

        $employee = $this->employeeRepository->update($employee, $data);
        $employee->load('shift');

        $this->logService->log("Updated employee profile: {$employee->name} (Code: {$employee->employee_code})");

        return response()->json([
            'success' => true,
            'message' => 'Employee updated successfully.',
            'data' => new EmployeeResource($employee)
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $employee = $this->employeeRepository->findById($id);

        if (!$employee) {
            return response()->json([
                'success' => false,
                'message' => 'Employee not found.'
            ], 404);
        }

        // Delete photo if exists
        if ($employee->photo) {
            $this->deleteStoredImage($employee->photo);
        }

        // Delete user account if linked
        if ($employee->user_id) {
            User::destroy($employee->user_id);
        }

        $this->employeeRepository->delete($employee);

        $this->logService->log("Deleted employee profile: {$employee->name} (Code: {$employee->employee_code})");

        return response()->json([
            'success' => true,
            'message' => 'Employee deleted successfully.'
        ]);
    }

    protected function saveBase64Image(string $base64Data): string
    {
        // Example: data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...
        @list($type, $fileData) = explode(';', $base64Data);
        @list(, $fileData) = explode(',', $fileData);
        $imageName = Str::random(10) . '.' . explode('/', explode(':', $type)[1])[1];
        
        // Save to public storage directory: storage/app/public/photos/
        Storage::disk('public')->put('photos/' . $imageName, base64_decode($fileData));
        
        return '/storage/photos/' . $imageName;
    }

    protected function deleteStoredImage(string $photoUrl): void
    {
        $path = str_replace('/storage/', '', $photoUrl);
        Storage::disk('public')->delete($path);
    }
}
