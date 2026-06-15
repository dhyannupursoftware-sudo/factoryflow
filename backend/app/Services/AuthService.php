<?php

namespace App\Services;

use App\Models\User;
use App\Repositories\EmployeeRepository;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthService
{
    public function __construct(
        protected ActivityLogService $logService,
        protected EmployeeRepository $employeeRepository
    ) {}

    public function login(string $email, string $password): array
    {
        $user = User::where('email', $email)->first();

        if (!$user || !Hash::check($password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Invalid credentials.'],
            ]);
        }

        if (!$user->is_active) {
            throw ValidationException::withMessages([
                'email' => ['Your account has been deactivated. Please contact support.'],
            ]);
        }

        // Update last login
        $user->last_login = now();
        $user->save();

        // Create API Token
        $token = $user->createToken('auth_token')->plainTextToken;

        // Log login activity
        $this->logService->log("User logged in: {$user->email}", $user->id);

        // Load associated employee details if any
        $employee = $this->employeeRepository->findByUserId($user->id);

        return [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'last_login' => $user->last_login,
                'employee' => $employee
            ],
            'token' => $token
        ];
    }

    public function register(array $data): array
    {
        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => 'Admin',
            'is_active' => true
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        $this->logService->log("User registered: {$user->email}", $user->id);

        return [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'last_login' => null,
                'employee' => null
            ],
            'token' => $token
        ];
    }

    public function logout(User $user): void
    {
        $user->tokens()->delete();
        $this->logService->log("User logged out: {$user->email}", $user->id);
    }
}
