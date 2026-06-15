<?php

namespace App\Services;

use App\Repositories\ActivityLogRepository;
use App\Models\ActivityLog;

class ActivityLogService
{
    public function __construct(
        protected ActivityLogRepository $repository
    ) {}

    public function log(string $action, ?int $userId = null): ActivityLog
    {
        $userId = $userId ?? (auth()->check() ? auth()->id() : null);
        
        // Skip log if there is no authenticated user context and none was provided
        if (!$userId) {
            // Create a default system-level log if needed or skip
            $userId = 1; // Assuming ID 1 is System/Admin, or let it be null. In our schema, user_id is nullable.
        }

        $ip = request()->ip();
        $device = request()->userAgent();

        return $this->repository->log($userId, $action, $ip, $device);
    }
}
