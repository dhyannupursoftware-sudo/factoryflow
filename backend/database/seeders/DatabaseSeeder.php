<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Shift;
use App\Models\Employee;
use App\Models\Attendance;
use App\Models\Leave;
use App\Models\Payroll;
use App\Models\ActivityLog;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Create Admins & HRs
        $admin = User::create([
            'name' => 'System Admin',
            'email' => 'admin@factoryflow.com',
            'password' => Hash::make('password'),
            'role' => 'Admin',
            'is_active' => true,
        ]);

        $hr = User::create([
            'name' => 'Sarah Jenkins (HR)',
            'email' => 'hr@factoryflow.com',
            'password' => Hash::make('password'),
            'role' => 'HR',
            'is_active' => true,
        ]);

        // Log initial actions
        ActivityLog::create([
            'user_id' => $admin->id,
            'action' => 'Database initialized and super admin seeded.',
            'ip_address' => '127.0.0.1',
            'device' => 'System Seeder'
        ]);

        ActivityLog::create([
            'user_id' => $hr->id,
            'action' => 'HR Manager account seeded.',
            'ip_address' => '127.0.0.1',
            'device' => 'System Seeder'
        ]);

        // 2. Create Shifts
        $morningShift = Shift::create([
            'name' => 'Morning Shift (A)',
            'start_time' => '08:00:00',
            'end_time' => '16:00:00',
            'late_after' => '08:15:00',
            'overtime_after' => '16:30:00',
        ]);

        $eveningShift = Shift::create([
            'name' => 'Evening Shift (B)',
            'start_time' => '16:00:00',
            'end_time' => '00:00:00',
            'late_after' => '16:15:00',
            'overtime_after' => '00:30:00',
        ]);

        $nightShift = Shift::create([
            'name' => 'Night Shift (C)',
            'start_time' => '00:00:00',
            'end_time' => '08:00:00',
            'late_after' => '00:15:00',
            'overtime_after' => '08:30:00',
        ]);

        // 3. Create Employees with User login accounts
        $employeesData = [
            [
                'name' => 'John Doe',
                'email' => 'john.doe@factoryflow.com',
                'code' => 'EMP-001',
                'phone' => '555-0199',
                'dept' => 'Assembly Line',
                'desg' => 'Senior Technician',
                'salary' => 4500.00,
                'shift' => $morningShift,
                'joining' => '2025-01-15',
            ],
            [
                'name' => 'Emily Watson',
                'email' => 'emily.watson@factoryflow.com',
                'code' => 'EMP-002',
                'phone' => '555-0128',
                'dept' => 'Quality Assurance',
                'desg' => 'QA Officer',
                'salary' => 4800.00,
                'shift' => $morningShift,
                'joining' => '2025-03-01',
            ],
            [
                'name' => 'Robert Chen',
                'email' => 'robert.chen@factoryflow.com',
                'code' => 'EMP-003',
                'phone' => '555-0174',
                'dept' => 'Packaging',
                'desg' => 'Machine Operator',
                'salary' => 3800.00,
                'shift' => $eveningShift,
                'joining' => '2025-06-20',
            ],
            [
                'name' => 'Marcus Aurelius',
                'email' => 'marcus.aurelius@factoryflow.com',
                'code' => 'EMP-004',
                'phone' => '555-0155',
                'dept' => 'Maintenance',
                'desg' => 'Lead Electrician',
                'salary' => 5200.00,
                'shift' => $nightShift,
                'joining' => '2024-11-10',
            ],
        ];

        $employees = [];
        foreach ($employeesData as $idx => $emp) {
            // Create user account for login
            $user = User::create([
                'name' => $emp['name'],
                'email' => $emp['email'],
                'password' => Hash::make('password'),
                'role' => 'Employee',
                'is_active' => true,
            ]);

            // Create employee profile
            $employees[] = Employee::create([
                'user_id' => $user->id,
                'employee_code' => $emp['code'],
                'name' => $emp['name'],
                'email' => $emp['email'],
                'phone' => $emp['phone'],
                'department' => $emp['dept'],
                'designation' => $emp['desg'],
                'joining_date' => $emp['joining'],
                'salary' => $emp['salary'],
                'shift_id' => $emp['shift']->id,
                'status' => 'Active',
                'photo' => 'https://images.unsplash.com/photo-' . (1500000000000 + ($idx * 1000000)) . '?w=150&h=150&fit=crop&crop=face'
            ]);
        }

        // 4. Seed Attendance History for last 15 days (excluding Sundays)
        // Let's seed from June 1st, 2026 to today (June 13th, 2026)
        $startDate = Carbon::create(2026, 6, 1);
        $endDate = Carbon::create(2026, 6, 13);
        
        for ($date = $startDate->copy(); $date->lte($endDate); $date->addDay()) {
            if ($date->dayOfWeek === Carbon::SUNDAY) {
                continue;
            }

            $dateStr = $date->toDateString();

            foreach ($employees as $employee) {
                $shift = $employee->shift;
                
                // Randomize attendance type
                $rand = rand(1, 100);
                
                if ($rand <= 5) {
                    // Absent (5% chance)
                    Attendance::create([
                        'employee_id' => $employee->id,
                        'date' => $dateStr,
                        'status' => 'Absent',
                        'check_in' => null,
                        'check_out' => null,
                        'late_minutes' => 0,
                        'overtime_hours' => 0.00
                    ]);
                } elseif ($rand <= 15) {
                    // Late check-in (10% chance)
                    $lateMinutes = rand(16, 45);
                    $checkInTime = Carbon::parse($dateStr . ' ' . $shift->start_time)->addMinutes($lateMinutes);
                    
                    // Standard checkout with possible minor overtime
                    $checkoutOT = rand(0, 100) > 80 ? rand(1, 2) : 0;
                    $checkOutTime = Carbon::parse($dateStr . ' ' . $shift->end_time)->addHours($checkoutOT);

                    Attendance::create([
                        'employee_id' => $employee->id,
                        'date' => $dateStr,
                        'status' => 'Late',
                        'check_in' => $checkInTime->toTimeString(),
                        'check_out' => $checkOutTime->toTimeString(),
                        'late_minutes' => $lateMinutes,
                        'overtime_hours' => $checkoutOT
                    ]);
                } else {
                    // Present on time (85% chance)
                    $checkInTime = Carbon::parse($dateStr . ' ' . $shift->start_time)->subMinutes(rand(5, 15));
                    
                    // Checkout overtime check
                    $checkoutOT = rand(0, 100) > 70 ? round(rand(50, 250) / 100, 2) : 0;
                    $checkOutTime = Carbon::parse($dateStr . ' ' . $shift->end_time)->addMinutes($checkoutOT * 60);

                    Attendance::create([
                        'employee_id' => $employee->id,
                        'date' => $dateStr,
                        'status' => 'Present',
                        'check_in' => $checkInTime->toTimeString(),
                        'check_out' => $checkOutTime->toTimeString(),
                        'late_minutes' => 0,
                        'overtime_hours' => $checkoutOT
                    ]);
                }
            }
        }

        // 5. Seed Leaves
        // John Doe has a sick leave approved in early June
        Leave::create([
            'employee_id' => $employees[0]->id,
            'leave_type' => 'Sick',
            'reason' => 'Severe seasonal flu, doctor advised 3 days rest.',
            'from_date' => '2026-06-02',
            'to_date' => '2026-06-04',
            'status' => 'Approved'
        ]);

        // Overwrite the attendance records for those sick leave days to 'Leave'
        Attendance::where('employee_id', $employees[0]->id)
            ->whereBetween('date', ['2026-06-02', '2026-06-04'])
            ->update([
                'status' => 'Leave',
                'check_in' => null,
                'check_out' => null,
                'late_minutes' => 0,
                'overtime_hours' => 0
            ]);

        // Emily Watson has a pending casual leave request for next week
        Leave::create([
            'employee_id' => $employees[1]->id,
            'leave_type' => 'Casual',
            'reason' => 'Attending family wedding.',
            'from_date' => '2026-06-18',
            'to_date' => '2026-06-20',
            'status' => 'Pending'
        ]);

        // Robert Chen has a rejected maternity/paternity request
        Leave::create([
            'employee_id' => $employees[2]->id,
            'leave_type' => 'Casual',
            'reason' => 'Personal work in hometown.',
            'from_date' => '2026-06-08',
            'to_date' => '2026-06-09',
            'status' => 'Rejected'
        ]);

        // 6. Seed Payroll for last month (May 2026)
        // We will mock generate them manually
        foreach ($employees as $employee) {
            $basic = (float) $employee->salary;
            
            // Mock minor overtime and deductions for May
            $otHours = rand(5, 18);
            $lateMin = rand(20, 100);
            
            $hourlyRate = $basic / 240;
            $otAmount = round($otHours * $hourlyRate * 1.5, 2);
            
            // Deduction = late minutes * 0.10 + flat penalty
            $deductions = round(($lateMin * 0.10) + (rand(0, 2) * 5.00), 2);
            $bonus = rand(0, 10) > 7 ? 200.00 : 0.00;
            
            $final = $basic + $otAmount + $bonus - $deductions;

            Payroll::create([
                'employee_id' => $employee->id,
                'month' => '2026-05',
                'basic_salary' => $basic,
                'overtime_amount' => $otAmount,
                'deductions' => $deductions,
                'bonus' => $bonus,
                'final_salary' => round($final, 2),
                'generated_by' => $admin->id
            ]);
        }
    }
}

