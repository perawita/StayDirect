<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Enums\RoomStatus;
use App\Enums\UserRole;
use App\Models\Guest;
use App\Models\Room;
use App\Models\RoomType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BookingApiTest extends TestCase
{
    use RefreshDatabase;

    private User $receptionist;
    private Guest $guest;
    private Room $room;

    protected function setUp(): void
    {
        parent::setUp();

        $this->receptionist = User::factory()->create([
            'role' => UserRole::RECEPTIONIST,
            'is_active' => true,
        ]);

        $roomType = RoomType::create([
            'name' => 'Deluxe',
            'slug' => 'deluxe',
            'base_price' => 500000,
            'default_capacity' => 2,
            'is_active' => true,
        ]);

        $this->room = Room::create([
            'room_type_id' => $roomType->id,
            'room_number' => '201',
            'floor' => 2,
            'capacity' => 2,
            'price_per_night' => 500000,
            'room_status' => RoomStatus::AVAILABLE,
        ]);

        $this->guest = Guest::create([
            'name' => 'Andi Wijaya',
            'phone' => '08129876543',
            'nationality' => 'Indonesia',
        ]);
    }

    public function test_create_booking_calculates_price_and_generates_code(): void
    {
        Sanctum::actingAs($this->receptionist);

        $checkIn = now()->addDays(2)->toDateString();
        $checkOut = now()->addDays(5)->toDateString();

        $response = $this->postJson('/api/v1/bookings', [
            'guest_id' => $this->guest->id,
            'room_id' => $this->room->id,
            'check_in_date' => $checkIn,
            'check_out_date' => $checkOut,
            'total_guests' => 2,
            'notes' => 'Meminta kamar lantai dua',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.booking_code', 'HTL-000001')
            ->assertJsonPath('data.total_nights', 3)
            ->assertJsonPath('data.price_per_night', 500000)
            ->assertJsonPath('data.total_amount', 1500000)
            ->assertJsonPath('data.booking_status', BookingStatus::PENDING->value)
            ->assertJsonPath('data.payment_status', PaymentStatus::UNPAID->value);
    }

    public function test_double_booking_on_overlapping_dates_is_rejected(): void
    {
        Sanctum::actingAs($this->receptionist);

        $checkIn = now()->addDays(3)->toDateString();
        $checkOut = now()->addDays(6)->toDateString();

        $this->postJson('/api/v1/bookings', [
            'guest_id' => $this->guest->id,
            'room_id' => $this->room->id,
            'check_in_date' => $checkIn,
            'check_out_date' => $checkOut,
            'total_guests' => 2,
        ])->assertStatus(201);

        // Overlapping date range
        $this->postJson('/api/v1/bookings', [
            'guest_id' => $this->guest->id,
            'room_id' => $this->room->id,
            'check_in_date' => now()->addDays(4)->toDateString(),
            'check_out_date' => now()->addDays(7)->toDateString(),
            'total_guests' => 1,
        ])->assertStatus(409)
            ->assertJsonPath('success', false);
    }

    public function test_booking_with_invalid_dates_or_exceeding_capacity_fails(): void
    {
        Sanctum::actingAs($this->receptionist);

        $this->postJson('/api/v1/bookings', [
            'guest_id' => $this->guest->id,
            'room_id' => $this->room->id,
            'check_in_date' => now()->addDays(5)->toDateString(),
            'check_out_date' => now()->addDays(3)->toDateString(),
            'total_guests' => 2,
        ])->assertStatus(422);

        $this->postJson('/api/v1/bookings', [
            'guest_id' => $this->guest->id,
            'room_id' => $this->room->id,
            'check_in_date' => now()->addDays(2)->toDateString(),
            'check_out_date' => now()->addDays(4)->toDateString(),
            'total_guests' => 5, // room capacity is 2
        ])->assertStatus(422);
    }

    public function test_confirm_and_cancel_booking_workflow(): void
    {
        Sanctum::actingAs($this->receptionist);

        $checkIn = now()->addDays(2)->toDateString();
        $checkOut = now()->addDays(4)->toDateString();

        $createRes = $this->postJson('/api/v1/bookings', [
            'guest_id' => $this->guest->id,
            'room_id' => $this->room->id,
            'check_in_date' => $checkIn,
            'check_out_date' => $checkOut,
            'total_guests' => 2,
        ]);

        $bookingId = $createRes->json('data.id');

        $this->patchJson("/api/v1/bookings/{$bookingId}/confirm")
            ->assertOk()
            ->assertJsonPath('data.booking_status', BookingStatus::CONFIRMED->value);

        $this->patchJson("/api/v1/bookings/{$bookingId}/cancel", [
            'reason' => 'Tamu membatalkan perjalanan',
        ])->assertOk()
            ->assertJsonPath('data.booking_status', BookingStatus::CANCELLED->value);

        // Cancelled booking frees up the room for new booking on same dates
        $this->postJson('/api/v1/bookings', [
            'guest_id' => $this->guest->id,
            'room_id' => $this->room->id,
            'check_in_date' => $checkIn,
            'check_out_date' => $checkOut,
            'total_guests' => 2,
        ])->assertStatus(201);
    }
}
