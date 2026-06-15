<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreShiftRequest;
use App\Http\Resources\ShiftResource;
use App\Models\Shift;
use App\Repositories\ShiftRepository;
use App\Services\ActivityLogService;
use Illuminate\Http\JsonResponse;

class ShiftController extends Controller
{
    public function __construct(
        protected ShiftRepository $shiftRepository,
        protected ActivityLogService $logService
    ) {}

    public function index(): JsonResponse
    {
        $shifts = $this->shiftRepository->all();

        return response()->json([
            'success' => true,
            'data' => ShiftResource::collection($shifts)
        ]);
    }

    public function store(StoreShiftRequest $request): JsonResponse
    {
        $shift = $this->shiftRepository->create($request->validated());

        $this->logService->log("Created shift: {$shift->name} ({$shift->start_time} - {$shift->end_time})");

        return response()->json([
            'success' => true,
            'message' => 'Shift created successfully.',
            'data' => new ShiftResource($shift)
        ], 210);
    }

    public function show(int $id): JsonResponse
    {
        $shift = $this->shiftRepository->findById($id);

        if (!$shift) {
            return response()->json([
                'success' => false,
                'message' => 'Shift not found.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => new ShiftResource($shift)
        ]);
    }

    public function update(StoreShiftRequest $request, int $id): JsonResponse
    {
        $shift = $this->shiftRepository->findById($id);

        if (!$shift) {
            return response()->json([
                'success' => false,
                'message' => 'Shift not found.'
            ], 404);
        }

        $shift = $this->shiftRepository->update($shift, $request->validated());

        $this->logService->log("Updated shift: {$shift->name}");

        return response()->json([
            'success' => true,
            'message' => 'Shift updated successfully.',
            'data' => new ShiftResource($shift)
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $shift = $this->shiftRepository->findById($id);

        if (!$shift) {
            return response()->json([
                'success' => false,
                'message' => 'Shift not found.'
            ], 404);
        }

        // Check if employees are assigned to this shift
        if ($shift->employees()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete shift. There are employees assigned to it.'
            ], 400);
        }

        $this->shiftRepository->delete($shift);

        $this->logService->log("Deleted shift: {$shift->name}");

        return response()->json([
            'success' => true,
            'message' => 'Shift deleted successfully.'
        ]);
    }
}
