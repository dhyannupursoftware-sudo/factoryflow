<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\Employee;
use App\Models\Shift;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PayrollTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected Shift $morningShift;
    protected Employee $employee;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::create([
            'name' => 'System Admin',
            'email' => 'admin@test.com',
            'password' => bcrypt('password'),
            'role' => 'Admin',
        ]);

        $this->morningShift = Shift::create([
            'name' => 'Morning Shift',
            'start_time' => '08:00:00',
            'end_time' => '17:00:00',
            'late_after' => '08:15:00',
            'overtime_after' => '17:30:00',
        ]);

        $this->employee = Employee::create([
            'employee_code' => 'EMP-001',
            'name' => 'John Doe',
            'email' => 'john@test.com',
            'phone' => '1234567890',
            'department' => 'Assembly Line',
            'designation' => 'Operator',
            'joining_date' => '2026-06-01',
            'salary' => 3000.00,
            'shift_id' => $this->morningShift->id,
            'status' => 'Active',
        ]);
    }

    public function test_payroll_calculates_salary_correctly(): void
    {
        // Salary calculations for June 2026:
        // Basic salary = 3000. Daily rate = 100. Hourly = 12.5. OT rate = 18.75.
        // Let's log some attendance:
        // Day 1: Late by 30 mins
        Attendance::create([
            'employee_id' => $this->employee->id,
            'date' => '2026-06-01',
            'check_in' => '08:30:00',
            'status' => 'Late',
            'late_minutes' => 30,
            'overtime_hours' => 0.00,
        ]);

        // Day 2: Overtime of 2 hours
        Attendance::create([
            'employee_id' => $this->employee->id,
            'date' => '2026-06-02',
            'check_in' => '08:00:00',
            'check_out' => '19:00:00',
            'status' => 'Present',
            'late_minutes' => 0,
            'overtime_hours' => 2.00,
        ]);

        // Day 3: Absent
        Attendance::create([
            'employee_id' => $this->employee->id,
            'date' => '2026-06-03',
            'status' => 'Absent',
            'late_minutes' => 0,
            'overtime_hours' => 0.00,
        ]);

        // Let's seed present records for all other working days (Mondays through Saturdays) in June 2026
        // to prevent them from being counted as unpaid days in standard calculations.
        // Sundays are skipped by the service itself.
        // June 2026 starts on a Monday (2026-06-01).
        // Let's create present logs for June 4th to June 30th (excluding Sundays: June 7, 14, 21, 28)
        $sundays = ['2026-06-07', '2026-06-14', '2026-06-21', '2026-06-28'];
        for ($day = 4; $day <= 30; $day++) {
            $dateStr = sprintf('2026-06-%02d', $day);
            if (in_array($dateStr, $sundays)) {
                continue;
            }

            Attendance::create([
                'employee_id' => $this->employee->id,
                'date' => $dateStr,
                'check_in' => '08:00:00',
                'check_out' => '17:00:00',
                'status' => 'Present',
                'late_minutes' => 0,
                'overtime_hours' => 0.00,
            ]);
        }

        // Now, trigger the payroll generation via the Admin endpoint
        $response = $this->actingAs($this->admin, 'sanctum')->postJson('/api/payrolls/generate', [
            'employee_id' => $this->employee->id,
            'month' => '2026-06',
            'bonus' => 100.00,
        ]);

        // Assert response values:
        // Basic: 3000
        // Overtime: 2 hrs * 18.75 = 37.50
        // Bonus: 100
        // Deductions: 1 absent day ($100) + late deductions (30 mins * $0.10 + $5 flat = $8) = 108.00
        // Final salary: 3000 + 37.50 + 100 - 108 = 2929.50
        $response->assertStatus(210)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.basic_salary', 3000)
            ->assertJsonPath('data.overtime_amount', 37.5)
            ->assertJsonPath('data.deductions', 108)
            ->assertJsonPath('data.bonus', 100)
            ->assertJsonPath('data.final_salary', 3029.5);

        $this->assertDatabaseHas('payrolls', [
            'employee_id' => $this->employee->id,
            'month' => '2026-06',
            'final_salary' => 3029.50,
        ]);
    }
}
