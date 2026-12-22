<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_login_get_profile_update_profile_and_logout(): void
    {
        $user = User::factory()->create([
            'email' => 'admin@staydirect.test',
            'password' => Hash::make('password123'),
            'role' => UserRole::ADMIN_HOTEL,
            'is_active' => true,
        ]);

        $loginResponse = $this->postJson('/api/v1/login', [
            'email' => 'admin@staydirect.test',
            'password' => 'password123',
        ]);

        $loginResponse->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonStructure([
                'success',
                'message',
                'data' => ['token', 'token_type', 'user' => ['id', 'name', 'email', 'role']],
            ]);

        $token = $loginResponse->json('data.token');

        $this->withToken($token)
            ->getJson('/api/v1/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'admin@staydirect.test');

        $this->withToken($token)
            ->putJson('/api/v1/profile', [
                'name' => 'Admin Updated',
                'phone' => '08199999999',
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Admin Updated');

        $this->withToken($token)
            ->postJson('/api/v1/logout')
            ->assertOk()
            ->assertJsonPath('success', true);
    }

    public function test_login_fails_with_invalid_credentials(): void
    {
        User::factory()->create([
            'email' => 'admin@staydirect.test',
            'password' => Hash::make('password123'),
        ]);

        $this->postJson('/api/v1/login', [
            'email' => 'admin@staydirect.test',
            'password' => 'wrong-password',
        ])->assertStatus(401)
            ->assertJsonPath('success', false);
    }

    public function test_unauthenticated_request_returns_401(): void
    {
        $this->getJson('/api/v1/me')
            ->assertStatus(401)
            ->assertJsonPath('success', false);
    }
}
