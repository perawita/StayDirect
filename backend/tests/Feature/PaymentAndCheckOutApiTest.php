<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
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

class PaymentAndCheckOutApiTest extends TestCase
{
    use RefreshDatabase;

    private User $receptionist;
    private User $cashier;
    private Guest $guest;
    private Room $room;

    protected function setUp(): void
    {
        parent::setUp();

        $this->receptionist = User::factory()->create(['role' => UserRole::RECEPTIONIST, 'is_active' => true]);
        $this->cashier = User::factory()->create(['role' => UserRole::CASHIER, 'is_active' => true]);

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
            'name' => 'Dewi Lestari',
            'phone' => '08123456711',
        ]);
    }

    public function test_partial_payment_idempotency_and_refund(): void
    {
        $booking = Booking::create([
            'booking_code' => 'HTL-000020',
            'guest_id' => $this->guest->id,
            'room_id' => $this->room->id,
            'check_in_date' => today(),
            'check_out_date' => today()->addDays(2),
            'total_nights' => 2,
            'total_guests' => 2,
            'price_per_night' => 500000,
            'subtotal' => 1000000,
            'total_amount' => 1000000,
            'remaining_amount' => 1000000,
            'booking_status' => BookingStatus::CONFIRMED,
        ]);

        Sanctum::actingAs($this->cashier);

        // Partial payment with idempotency key
        $res1 = $this->postJson('/api/v1/payments', [
            'booking_id' => $booking->id,
            'payment_type' => PaymentType::BOOKING_PAYMENT->value,
            'payment_method' => 'qris',
            'amount' => 400000,
            'idempotency_key' => 'pay-key-001',
        ]);
        $res1->assertStatus(201);

        // Duplicate request with same idempotency_key returns existing payment without double charge
        $res2 = $this->postJson('/api/v1/payments', [
            'booking_id' => $booking->id,
            'payment_type' => PaymentType::BOOKING_PAYMENT->value,
            'payment_method' => 'qris',
            'amount' => 400000,
            'idempotency_key' => 'pay-key-001',
        ]);
        $res2->assertStatus(201);

        $booking->refresh();
        $this->assertEquals(400000, (float) $booking->paid_amount);
        $this->assertEquals(600000, (float) $booking->remaining_amount);
        $this->assertEquals(PaymentStatus::PARTIAL, $booking->payment_status);

        // Refund payment
        $paymentId = $res1->json('data.id');
        $this->postJson("/api/v1/payments/{$paymentId}/refund", [
            'notes' => 'Koreksi pembayaran',
        ])->assertStatus(201);

        // Double refund fails
        $this->postJson("/api/v1/payments/{$paymentId}/refund")->assertStatus(409);

        $booking->refresh();
        $this->assertEquals(0, (float) $booking->paid_amount);
        $this->assertEquals(PaymentStatus::REFUNDED, $booking->payment_status);
    }

    public function test_full_checkout_flow_with_additional_charges_deposit_refund_and_invoice(): void
    {
        $booking = Booking::create([
            'booking_code' => 'HTL-000021',
            'guest_id' => $this->guest->id,
            'room_id' => $this->room->id,
            'check_in_date' => today(),
            'check_out_date' => today()->addDays(2),
            'total_nights' => 2,
            'total_guests' => 2,
            'price_per_night' => 500000,
            'subtotal' => 1000000,
            'total_amount' => 1000000,
            'paid_amount' => 1000000,
            'remaining_amount' => 0,
            'booking_status' => BookingStatus::CONFIRMED,
            'payment_status' => PaymentStatus::PAID,
        ]);

        Sanctum::actingAs($this->receptionist);

        // Check-in with 300.000 deposit
        $this->postJson("/api/v1/bookings/{$booking->id}/check-in", [
            'identity_verified' => true,
            'deposit_amount' => 300000,
            'deposit_payment_method' => 'cash',
        ])->assertStatus(201);

        // Checkout with 100.000 minibar charge -> uses 100.000 from deposit, refunds 200.000
        $checkoutRes = $this->postJson("/api/v1/bookings/{$booking->id}/check-out", [
            'additional_charges' => [
                [
                    'description' => 'Minibar Snack',
                    'category' => 'minibar',
                    'quantity' => 2,
                    'unit_price' => 50000,
                ],
            ],
            'use_deposit' => true,
            'payment_amount' => 0,
            'payment_method' => 'cash',
            'idempotency_key' => 'co-key-001',
        ]);

        $checkoutRes->assertStatus(201)
            ->assertJsonPath('data.final_total', 1100000)
            ->assertJsonPath('data.deposit_used', 100000)
            ->assertJsonPath('data.deposit_refunded', 200000);

        $this->assertEquals(BookingStatus::CHECKED_OUT, $booking->fresh()->booking_status);
        $this->assertEquals(RoomStatus::CLEANING, $this->room->fresh()->room_status);
        $this->assertDatabaseHas('invoices', ['booking_id' => $booking->id, 'total_amount' => 1100000]);

        // Double checkout fails
        $this->postJson("/api/v1/bookings/{$booking->id}/check-out", [
            'payment_amount' => 0,
        ])->assertStatus(409);
    }

    public function test_checkout_fails_when_payment_is_insufficient(): void
    {
        $booking = Booking::create([
            'booking_code' => 'HTL-000022',
            'guest_id' => $this->guest->id,
            'room_id' => $this->room->id,
            'check_in_date' => today(),
            'check_out_date' => today()->addDays(1),
            'total_nights' => 1,
            'total_guests' => 1,
            'price_per_night' => 500000,
            'subtotal' => 500000,
            'total_amount' => 500000,
            'paid_amount' => 0,
            'remaining_amount' => 500000,
            'booking_status' => BookingStatus::CHECKED_IN,
        ]);
        $this->room->update(['room_status' => RoomStatus::OCCUPIED]);

        Sanctum::actingAs($this->receptionist);

        $this->postJson("/api/v1/bookings/{$booking->id}/check-out", [
            'payment_amount' => 200000,
            'payment_method' => 'cash',
        ])->assertStatus(422);
    }
}
