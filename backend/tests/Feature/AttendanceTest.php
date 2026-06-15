<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\Employee;
use App\Models\Shift;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AttendanceTest extends TestCase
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
            'joining_date' => '2026-01-01',
            'salary' => 3000.00,
            'shift_id' => $this->morningShift->id,
            'status' => 'Active',
        ]);
    }

    public function test_employee_can_check_in_on_time(): void
    {
        // Mock time to be 08:05:00 (on-time, before late_after 08:15:00)
        Carbon::setTestNow('2026-06-13 08:05:00');

        $response = $this->actingAs($this->admin, 'sanctum')->postJson('/api/attendance/scan', [
            'employee_code' => 'EMP-001',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'Present')
            ->assertJsonPath('data.late_minutes', 0);

        $attendance = Attendance::where('employee_id', $this->employee->id)->whereDate('date', '2026-06-13')->first();
        $this->assertNotNull($attendance);
        $this->assertEquals('Present', $attendance->status);
        $this->assertEquals(0, $attendance->late_minutes);
    }

    public function test_employee_is_marked_late_if_after_threshold(): void
    {
        // Mock time to be 08:25:00 (after late_after 08:15:00)
        Carbon::setTestNow('2026-06-13 08:25:00');

        $response = $this->actingAs($this->admin, 'sanctum')->postJson('/api/attendance/scan', [
            'employee_code' => 'EMP-001',
        ]);

        // 08:25 is 25 minutes after start_time 08:00
        $response->assertStatus(200)
            ->assertJsonPath('data.status', 'Late')
            ->assertJsonPath('data.late_minutes', 25);
    }

    public function test_employee_can_check_out_and_earn_overtime(): void
    {
        // 1. Check-in at 08:00
        Carbon::setTestNow('2026-06-13 08:00:00');
        $this->actingAs($this->admin, 'sanctum')->postJson('/api/attendance/scan', [
            'employee_code' => 'EMP-001',
        ]);

        // 2. Check-out at 18:30 (overtime_after is 17:30, standard end is 17:00)
        // 18:30 is 1.5 hours after 17:00
        Carbon::setTestNow('2026-06-13 18:30:00');
        $response = $this->actingAs($this->admin, 'sanctum')->postJson('/api/attendance/scan', [
            'employee_code' => 'EMP-001',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.overtime_hours', 1.5);

        $attendance = Attendance::where('employee_id', $this->employee->id)->whereDate('date', '2026-06-13')->first();
        $this->assertNotNull($attendance);
        $this->assertEquals(1.5, (float)$attendance->overtime_hours);
    }
}
