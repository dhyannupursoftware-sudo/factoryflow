<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class GeneratePayrollRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'employee_id' => ['required', 'integer', 'exists:employees,id'],
            'month' => ['required', 'string', 'regex:/^\d{4}-\d{2}$/'], // Validates YYYY-MM
            'bonus' => ['nullable', 'numeric', 'min:0'],
        ];
    }
}
