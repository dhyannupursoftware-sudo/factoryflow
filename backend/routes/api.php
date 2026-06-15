<?php

use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\EmployeeController;
use App\Http\Controllers\API\ShiftController;
use App\Http\Controllers\API\AttendanceController;
use App\Http\Controllers\API\LeaveController;
use App\Http\Controllers\API\PayrollController;
use App\Http\Controllers\API\ReportController;
use App\Http\Controllers\API\SettingsController;
use Illuminate\Support\Facades\Route;

// Public guest routes
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

// Protected routes (requires valid API token)
Route::middleware('auth:sanctum')->group(function () {
    
    // Auth profile endpoints
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // Employee Self Panel (Accessible by any employee)
    Route::get('/attendance/my-attendance', [AttendanceController::class, 'getMyAttendance']);
    Route::get('/payrolls/my-payroll', [PayrollController::class, 'getMyPayroll']);
    Route::get('/leaves/my-leaves', [LeaveController::class, 'getMyLeaves']);
    Route::post('/leaves', [LeaveController::class, 'store']); // apply for leave

    // Admin & HR management routes
    Route::middleware('role:Admin,HR')->group(function () {
        
        // Employee Management
        Route::apiResource('employees', EmployeeController::class);
        
        // Shift Management
        Route::apiResource('shifts', ShiftController::class);
        
        // Attendance logs & scan triggers
        Route::get('/attendance', [AttendanceController::class, 'index']);
        Route::get('/attendance/today-stats', [AttendanceController::class, 'getTodayStats']);
        Route::post('/attendance/scan', [AttendanceController::class, 'scan']);
        
        // Leaves Approval
        Route::get('/leaves', [LeaveController::class, 'index']);
        Route::put('/leaves/{id}', [LeaveController::class, 'updateStatus']); // approve/reject
        
        // Payroll Operations
        Route::get('/payrolls', [PayrollController::class, 'index']);
        Route::post('/payrolls/generate', [PayrollController::class, 'generate']);
        Route::get('/payrolls/{id}', [PayrollController::class, 'show']);

        // Reports and Charts Data
        Route::get('/reports/dashboard-stats', [ReportController::class, 'getDashboardStats']);
        Route::get('/reports/attendance', [ReportController::class, 'getAttendanceReport']);
        Route::get('/reports/payroll', [ReportController::class, 'getPayrollReport']);
        Route::get('/reports/charts', [ReportController::class, 'getChartData']);

        // System Settings & Security Audit Logs
        Route::get('/settings/logs', [SettingsController::class, 'getLogs']);
    });
});

