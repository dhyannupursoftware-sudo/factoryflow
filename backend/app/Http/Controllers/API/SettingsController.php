<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\ActivityLogResource;
use App\Repositories\ActivityLogRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function __construct(
        protected ActivityLogRepository $activityLogRepository
    ) {}

    public function getLogs(Request $request): JsonResponse
    {
        // Only Admin and HR can view activity logs
        $filters = $request->only(['search', 'user_id']);
        $logs = $this->activityLogRepository->paginate(25, $filters);

        return response()->json([
            'success' => true,
            'data' => ActivityLogResource::collection($logs->items()),
            'meta' => [
                'current_page' => $logs->currentPage(),
                'last_page' => $logs->lastPage(),
                'per_page' => $logs->perPage(),
                'total' => $logs->total()
            ]
        ]);
    }
}
