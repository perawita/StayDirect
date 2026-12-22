<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\UpdateProfileRequest;
use App\Http\Resources\UserResource;
use App\Services\ActivityLogService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly ActivityLogService $activityLog)
    {
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $user = \App\Models\User::where('email', $request->validated('email'))->first();

        if (! $user || ! Hash::check($request->validated('password'), $user->password)) {
            return $this->errorResponse('Email atau password salah.', 401);
        }

        if (! $user->is_active) {
            return $this->errorResponse('Akun pengguna tidak aktif.', 403);
        }

        $tokenName = $request->validated('device_name') ?? 'api-token';
        $token = $user->createToken($tokenName)->plainTextToken;

        $this->activityLog->log($user, 'auth.login', 'Admin login ke sistem', $user);

        return $this->successResponse([
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => new UserResource($user),
        ], 'Login berhasil.');
    }

    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();
        $user?->currentAccessToken()?->delete();

        $this->activityLog->log($user, 'auth.logout', 'Admin logout dari sistem', $user);

        return $this->successResponse(null, 'Logout berhasil.');
    }

    public function me(Request $request): JsonResponse
    {
        return $this->successResponse(new UserResource($request->user()), 'Profil pengguna.');
    }

    public function updateProfile(UpdateProfileRequest $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validated();

        if (empty($data['password'])) {
            unset($data['password']);
        }

        $user->update($data);

        $this->activityLog->log($user, 'auth.profile_updated', 'Memperbarui profil pengguna', $user);

        return $this->successResponse(new UserResource($user->fresh()), 'Profil berhasil diperbarui.');
    }
}
