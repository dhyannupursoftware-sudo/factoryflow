<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PayrollResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'employee_id' => $this->employee_id,
            'month' => $this->month,
            'basic_salary' => (float) $this->basic_salary,
            'overtime_amount' => (float) $this->overtime_amount,
            'deductions' => (float) $this->deductions,
            'bonus' => (float) $this->bonus,
            'final_salary' => (float) $this->final_salary,
            'generated_by' => $this->generated_by,
            'employee' => new EmployeeResource($this->whenLoaded('employee')),
            'generator' => new UserResource($this->whenLoaded('generator')),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
