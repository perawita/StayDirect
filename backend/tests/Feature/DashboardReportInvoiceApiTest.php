<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Enums\InvoiceStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Enums\RoomStatus;
use App\Enums\UserRole;
use App\Models\Booking;
use App\Models\Guest;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Room;
use App\Models\RoomType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DashboardReportInvoiceApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_reports_and_invoices_return_accurate_data(): void
    {
        $admin = User::factory()->create(['role' => UserRole::ADMIN_HOTEL, 'is_active' => true]);
        $housekeeping = User::factory()->create(['role' => UserRole::HOUSEKEEPING, 'is_active' => true]);

        $roomType = RoomType::create([
            'name' => 'Suite',
            'slug' => 'suite',
            'base_price' => 900000,
            'default_capacity' => 4,
            'is_active' => true,
        ]);

        $room = Room::create([
            'room_type_id' => $roomType->id,
            'room_number' => '301',
            'floor' => 3,
            'capacity' => 4,
            'price_per_night' => 900000,
            'room_status' => RoomStatus::OCCUPIED,
        ]);

        $guest = Guest::create(['name' => 'Budi', 'phone' => '08123456789']);

        $booking = Booking::create([
            'booking_code' => 'HTL-000030',
            'guest_id' => $guest->id,
            'room_id' => $room->id,
            'check_in_date' => today(),
            'check_out_date' => today()->addDays(2),
            'total_nights' => 2,
            'total_guests' => 2,
            'price_per_night' => 900000,
            'subtotal' => 1800000,
            'total_amount' => 1800000,
            'paid_amount' => 1800000,
            'remaining_amount' => 0,
            'booking_status' => BookingStatus::CHECKED_IN,
            'payment_status' => PaymentStatus::PAID,
        ]);

        Payment::create([
            'booking_id' => $booking->id,
            'transaction_code' => 'TRX-TEST-001',
            'payment_type' => PaymentType::BOOKING_PAYMENT,
            'payment_method' => PaymentMethod::BANK_TRANSFER,
            'amount' => 1800000,
            'payment_status' => PaymentStatus::PAID,
            'payment_date' => now(),
            'received_by' => $admin->id,
        ]);

        $invoice = Invoice::create([
            'invoice_number' => 'INV-202612-000001',
            'booking_id' => $booking->id,
            'guest_id' => $guest->id,
            'subtotal' => 1800000,
            'total_amount' => 1800000,
            'paid_amount' => 1800000,
            'status' => InvoiceStatus::PAID,
            'issued_at' => now(),
            'issued_by' => $admin->id,
            'line_items' => [
                ['description' => 'Biaya Kamar (2 malam)', 'quantity' => 2, 'unit_price' => 900000, 'total' => 1800000],
            ],
        ]);

        // Housekeeping cannot access dashboard or reports
        Sanctum::actingAs($housekeeping);
        $this->getJson('/api/v1/dashboard/summary')->assertStatus(403);
        $this->getJson('/api/v1/reports/revenue')->assertStatus(403);

        Sanctum::actingAs($admin);
        $this->getJson('/api/v1/dashboard/summary')
            ->assertOk()
            ->assertJsonPath('data.rooms.occupied', 1)
            ->assertJsonPath('data.bookings.staying_guests', 2)
            ->assertJsonPath('data.revenue.today', 1800000);

        $this->getJson('/api/v1/dashboard/revenue?days=7')->assertOk()->assertJsonPath('data.total_revenue', 1800000);
        $this->getJson('/api/v1/dashboard/occupancy?days=7')->assertOk()->assertJsonCount(7, 'data.series');
        $this->getJson('/api/v1/dashboard/recent-bookings')->assertOk()->assertJsonCount(1, 'data');

        $this->getJson('/api/v1/reports/bookings?period=today')->assertOk()->assertJsonPath('data.summary.total_bookings', 1);
        $this->getJson('/api/v1/reports/revenue?period=today')->assertOk()->assertJsonPath('data.net_revenue', 1800000);
        $this->getJson('/api/v1/reports/occupancy?period=today')->assertOk()->assertJsonPath('data.occupied_room_nights', 2);

        $this->getJson('/api/v1/invoices')->assertOk()->assertJsonCount(1, 'data.items');
        $this->getJson("/api/v1/invoices/{$invoice->id}")->assertOk()->assertJsonPath('data.invoice_number', 'INV-202612-000001');
        $this->get("/api/v1/invoices/{$invoice->id}/download")->assertOk()->assertHeader('Content-Type', 'text/plain; charset=UTF-8');
    }
}
