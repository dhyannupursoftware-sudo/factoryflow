<?php

namespace App\Services;

use App\Models\Leave;
use App\Repositories\LeaveRepository;
use Illuminate\Validation\ValidationException;

class LeaveService
{
    public function __construct(
        protected LeaveRepository $leaveRepository,
        protected ActivityLogService $logService
    ) {}

    public function applyLeave(array $data): Leave
    {
        $from = $data['from_date'];
        $to = $data['to_date'];

        if (strtotime($from) > strtotime($to)) {
            throw ValidationException::withMessages([
                'from_date' => ['From Date cannot be after To Date.'],
            ]);
        }

        $leave = $this->leaveRepository->create(array_merge($data, [
            'status' => 'Pending'
        ]));

        $this->logService->log("Applied for leave: Employee ID {$leave->employee_id}, Type: {$leave->leave_type}");

        return $leave;
    }

    public function updateStatus(int $leaveId, string $status): Leave
    {
        if (!in_array($status, ['Approved', 'Rejected'])) {
            throw ValidationException::withMessages([
                'status' => ['Invalid status update.'],
            ]);
        }

        $leave = $this->leaveRepository->findById($leaveId);

        if (!$leave) {
            throw ValidationException::withMessages([
                'leave_id' => ['Leave request not found.'],
            ]);
        }

        $leave = $this->leaveRepository->update($leave, [
            'status' => $status
        ]);

        $this->logService->log("Leave request {$status}: ID {$leave->id} for Employee: {$leave->employee->name}");

        return $leave;
    }
}
