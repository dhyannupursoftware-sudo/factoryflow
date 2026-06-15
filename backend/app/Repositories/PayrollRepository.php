<?php

namespace App\Repositories;

use App\Models\Payroll;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class PayrollRepository
{
    public function paginate(int $perPage = 15, array $filters = []): LengthAwarePaginator
    {
        $query = Payroll::with(['employee', 'generator']);

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->whereHas('employee', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('employee_code', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['month'])) {
            $query->where('month', $filters['month']);
        }

        if (!empty($filters['department'])) {
            $query->whereHas('employee', function ($q) use ($filters) {
                $q->where('department', $filters['department']);
            });
        }

        return $query->latest('month')->paginate($perPage);
    }

    public function findById(int $id): ?Payroll
    {
        return Payroll::with(['employee', 'generator'])->find($id);
    }

    public function findByEmployeeAndMonth(int $employeeId, string $month): ?Payroll
    {
        return Payroll::where('employee_id', $employeeId)
            ->where('month', $month)
            ->first();
    }

    public function create(array $data): Payroll
    {
        return Payroll::create($data);
    }

    public function update(Payroll $payroll, array $data): Payroll
    {
        $payroll->update($data);
        return $payroll;
    }

    public function delete(Payroll $payroll): bool
    {
        return $payroll->delete();
    }

    public function getForEmployee(int $employeeId): Collection
    {
        return Payroll::where('employee_id', $employeeId)->orderBy('month', 'desc')->get();
    }

    public function getStatsForMonth(string $month): array
    {
        $records = Payroll::where('month', $month)->get();

        return [
            'total_expense' => $records->sum('final_salary'),
            'total_basic' => $records->sum('basic_salary'),
            'total_overtime' => $records->sum('overtime_amount'),
            'total_bonus' => $records->sum('bonus'),
            'total_deductions' => $records->sum('deductions'),
            'employees_paid' => $records->count()
        ];
    }
}
