<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEmployeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $employeeId = $this->route('employee'); // retrieves the employee ID from route parameters if updating

        return [
            'employee_code' => [
                'required',
                'string',
                Rule::unique('employees', 'employee_code')->ignore($employeeId),
            ],
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                Rule::unique('employees', 'email')->ignore($employeeId),
            ],
            'phone' => ['nullable', 'string', 'max:20'],
            'department' => ['required', 'string', 'max:255'],
            'designation' => ['required', 'string', 'max:255'],
            'joining_date' => ['required', 'date'],
            'salary' => ['required', 'numeric', 'min:0'],
            'photo' => ['nullable', 'string'], // base64 URL or file path string
            'shift_id' => ['nullable', 'integer', 'exists:shifts,id'],
            'status' => ['nullable', 'string', Rule::in(['Active', 'Inactive'])],
            
            // Optional flags for auto-creating a login account
            'create_user_account' => ['nullable', 'boolean'],
            'password' => ['nullable', 'string', 'min:6'],
            'role' => ['nullable', 'string', Rule::in(['Admin', 'HR', 'Employee'])],
        ];
    }
}
