<?php

namespace Tests\Feature;

use App\Enums\RoomStatus;
use App\Enums\UserRole;
use App\Models\Room;
use App\Models\RoomType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class RoomAndGuestApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_hotel_can_crud_room_types_and_rooms_and_housekeeping_can_update_status(): void
    {
        $admin = User::factory()->create(['role' => UserRole::ADMIN_HOTEL, 'is_active' => true]);
        $housekeeping = User::factory()->create(['role' => UserRole::HOUSEKEEPING, 'is_active' => true]);

        Sanctum::actingAs($admin);

        $typeRes = $this->postJson('/api/v1/room-types', [
            'name' => 'Deluxe King',
            'base_price' => 600000,
            'default_capacity' => 2,
            'facilities' => ['AC', 'Wi-Fi'],
        ]);
        $typeRes->assertStatus(201)->assertJsonPath('data.name', 'Deluxe King');
        $roomTypeId = $typeRes->json('data.id');

        $roomRes = $this->postJson('/api/v1/rooms', [
            'room_type_id' => $roomTypeId,
            'room_number' => '205',
            'floor' => 2,
            'capacity' => 2,
            'price_per_night' => 600000,
        ]);
        $roomRes->assertStatus(201)->assertJsonPath('data.room_number', '205');
        $roomId = $roomRes->json('data.id');

        // Housekeeping cannot create room
        Sanctum::actingAs($housekeeping);
        $this->postJson('/api/v1/rooms', [
            'room_type_id' => $roomTypeId,
            'room_number' => '206',
            'floor' => 2,
            'capacity' => 2,
            'price_per_night' => 600000,
        ])->assertStatus(403);

        // Housekeeping can update room status
        $this->patchJson("/api/v1/rooms/{$roomId}/status", [
            'room_status' => RoomStatus::CLEANING->value,
        ])->assertOk()->assertJsonPath('data.room_status', RoomStatus::CLEANING->value);
    }

    public function test_room_availability_returns_available_rooms_and_estimated_price(): void
    {
        $receptionist = User::factory()->create(['role' => UserRole::RECEPTIONIST, 'is_active' => true]);
        Sanctum::actingAs($receptionist);

        $roomType = RoomType::create([
            'name' => 'Standard',
            'slug' => 'standard',
            'base_price' => 300000,
            'default_capacity' => 2,
            'is_active' => true,
        ]);

        Room::create([
            'room_type_id' => $roomType->id,
            'room_number' => '101',
            'floor' => 1,
            'capacity' => 2,
            'price_per_night' => 350000,
            'room_status' => RoomStatus::AVAILABLE,
        ]);

        $checkIn = now()->addDays(2)->toDateString();
        $checkOut = now()->addDays(5)->toDateString();

        $this->getJson("/api/v1/rooms/availability?check_in_date={$checkIn}&check_out_date={$checkOut}")
            ->assertOk()
            ->assertJsonPath('data.total_nights', 3)
            ->assertJsonPath('data.available_count', 1)
            ->assertJsonPath('data.rooms.0.estimated_total', 1050000);
    }

    public function test_guest_identity_is_masked_for_cashier_and_visible_for_receptionist(): void
    {
        $receptionist = User::factory()->create(['role' => UserRole::RECEPTIONIST, 'is_active' => true]);
        $cashier = User::factory()->create(['role' => UserRole::CASHIER, 'is_active' => true]);

        Sanctum::actingAs($receptionist);
        $guestRes = $this->postJson('/api/v1/guests', [
            'name' => 'Siti Aminah',
            'phone' => '08123456789',
            'identity_type' => 'ktp',
            'identity_number' => '3201010101990009',
        ]);
        $guestRes->assertStatus(201)
            ->assertJsonPath('data.identity_number', '3201010101990009');

        $guestId = $guestRes->json('data.id');

        Sanctum::actingAs($cashier);
        $this->getJson("/api/v1/guests/{$guestId}")
            ->assertOk()
            ->assertJsonPath('data.identity_type', null)
            ->assertJsonPath('data.identity_number', '************0009');
    }
}
