<?php

namespace Tests\Unit;

use App\Enums\BookingStatus;
use App\Enums\RoomStatus;
use App\Models\Booking;
use App\Models\Guest;
use App\Models\Room;
use App\Models\RoomType;
use App\Services\RoomAvailabilityService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoomAvailabilityServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_expired_pending_hold_does_not_block_availability(): void
    {
        $roomType = RoomType::create([
            'name' => 'Standard',
            'slug' => 'standard',
            'base_price' => 300000,
            'default_capacity' => 2,
            'is_active' => true,
        ]);

        $room = Room::create([
            'room_type_id' => $roomType->id,
            'room_number' => '101',
            'floor' => 1,
            'capacity' => 2,
            'price_per_night' => 300000,
            'room_status' => RoomStatus::AVAILABLE,
        ]);

        $guest = Guest::create(['name' => 'Guest', 'phone' => '0812345']);

        Booking::create([
            'booking_code' => 'HTL-000099',
            'guest_id' => $guest->id,
            'room_id' => $room->id,
            'check_in_date' => now()->addDays(2)->toDateString(),
            'check_out_date' => now()->addDays(4)->toDateString(),
            'total_nights' => 2,
            'total_guests' => 1,
            'price_per_night' => 300000,
            'subtotal' => 600000,
            'total_amount' => 600000,
            'remaining_amount' => 600000,
            'booking_status' => BookingStatus::PENDING,
            'hold_expires_at' => now()->subMinutes(10),
        ]);

        $service = new RoomAvailabilityService();
        $this->assertTrue($service->isRoomAvailable(
            $room->id,
            now()->addDays(2)->toDateString(),
            now()->addDays(4)->toDateString()
        ));
    }
}
