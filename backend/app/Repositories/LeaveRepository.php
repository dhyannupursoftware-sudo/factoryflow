<?php

namespace App\Repositories;

use App\Models\Leave;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class LeaveRepository
{
    public function paginate(int $perPage = 15, array $filters = []): LengthAwarePaginator
    {
        $query = Leave::with('employee');

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->whereHas('employee', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('employee_code', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['leave_type'])) {
            $query->where('leave_type', $filters['leave_type']);
        }

        return $query->latest()->paginate($perPage);
    }

    public function findById(int $id): ?Leave
    {
        return Leave::with('employee')->find($id);
    }

    public function create(array $data): Leave
    {
        return Leave::create($data);
    }

    public function update(Leave $leave, array $data): Leave
    {
        $leave->update($data);
        return $leave;
    }

    public function getForEmployee(int $employeeId): Collection
    {
        return Leave::where('employee_id', $employeeId)->latest()->get();
    }

    public function getApprovedLeavesInDateRange(int $employeeId, string $startDate, string $endDate): Collection
    {
        return Leave::where('employee_id', $employeeId)
            ->where('status', 'Approved')
            ->where(function ($query) use ($startDate, $endDate) {
                $query->whereBetween('from_date', [$startDate, $endDate])
                      ->orWhereBetween('to_date', [$startDate, $endDate])
                      ->orWhere(function ($q) use ($startDate, $endDate) {
                          $q->where('from_date', '<=', $startDate)
                            ->where('to_date', '>=', $endDate);
                      });
            })
            ->get();
    }
}
