<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Enums\RoomStatus;
use App\Enums\UserRole;
use App\Models\Booking;
use App\Models\Guest;
use App\Models\Room;
use App\Models\RoomType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CheckInApiTest extends TestCase
{
    use RefreshDatabase;

    private User $receptionist;
    private Guest $guest;
    private Room $room;

    protected function setUp(): void
    {
        parent::setUp();

        $this->receptionist = User::factory()->create(['role' => UserRole::RECEPTIONIST, 'is_active' => true]);
        $roomType = RoomType::create([
            'name' => 'Standard',
            'slug' => 'standard',
            'base_price' => 350000,
            'default_capacity' => 2,
            'is_active' => true,
        ]);

        $this->room = Room::create([
            'room_type_id' => $roomType->id,
            'room_number' => '101',
            'floor' => 1,
            'capacity' => 2,
            'price_per_night' => 350000,
            'room_status' => RoomStatus::AVAILABLE,
        ]);

        $this->guest = Guest::create([
            'name' => 'Rudi Hartono',
            'phone' => '08123456700',
            'identity_type' => 'ktp',
            'identity_number' => '3201010101900002',
        ]);
    }

    public function test_check_in_success_and_prevents_double_check_in(): void
    {
        Sanctum::actingAs($this->receptionist);

        $booking = Booking::create([
            'booking_code' => 'HTL-000010',
            'guest_id' => $this->guest->id,
            'room_id' => $this->room->id,
            'check_in_date' => today(),
            'check_out_date' => today()->addDays(2),
            'total_nights' => 2,
            'total_guests' => 2,
            'price_per_night' => 350000,
            'subtotal' => 700000,
            'total_amount' => 700000,
            'remaining_amount' => 700000,
            'booking_status' => BookingStatus::CONFIRMED,
        ]);

        $this->getJson('/api/v1/check-ins/today')
            ->assertOk()
            ->assertJsonCount(1, 'data.items');

        $this->postJson("/api/v1/bookings/{$booking->id}/check-in", [
            'identity_verified' => true,
            'deposit_amount' => 200000,
            'deposit_payment_method' => 'cash',
        ])->assertStatus(201)
            ->assertJsonPath('data.deposit_amount', 200000);

        $this->assertEquals(BookingStatus::CHECKED_IN, $booking->fresh()->booking_status);
        $this->assertEquals(RoomStatus::OCCUPIED, $this->room->fresh()->room_status);
        $this->assertDatabaseHas('activity_logs', [
            'action' => 'check_in.processed',
            'user_id' => $this->receptionist->id,
        ]);

        // Double check-in rejected
        $this->postJson("/api/v1/bookings/{$booking->id}/check-in", [
            'identity_verified' => true,
        ])->assertStatus(409);
    }

    public function test_check_in_fails_if_room_is_cleaning_or_booking_cancelled(): void
    {
        Sanctum::actingAs($this->receptionist);

        $this->room->update(['room_status' => RoomStatus::CLEANING]);

        $booking = Booking::create([
            'booking_code' => 'HTL-000011',
            'guest_id' => $this->guest->id,
            'room_id' => $this->room->id,
            'check_in_date' => today(),
            'check_out_date' => today()->addDays(2),
            'total_nights' => 2,
            'total_guests' => 1,
            'price_per_night' => 350000,
            'subtotal' => 700000,
            'total_amount' => 700000,
            'remaining_amount' => 700000,
            'booking_status' => BookingStatus::CONFIRMED,
        ]);

        $this->postJson("/api/v1/bookings/{$booking->id}/check-in", [
            'identity_verified' => true,
        ])->assertStatus(409);

        $this->room->update(['room_status' => RoomStatus::AVAILABLE]);
        $booking->update(['booking_status' => BookingStatus::CANCELLED]);

        $this->postJson("/api/v1/bookings/{$booking->id}/check-in", [
            'identity_verified' => true,
        ])->assertStatus(409);
    }
}
