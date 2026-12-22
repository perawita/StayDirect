<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\RoomStatus;
use App\Models\Booking;
use App\Models\Room;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Collection;

class RoomAvailabilityService
{
    /**
     * Check if a specific room is available for the given date range.
     * Excludes cancelled/checked_out/no_show and expired pending holds.
     */
    public function isRoomAvailable(
        int $roomId,
        string $checkInDate,
        string $checkOutDate,
        ?int $ignoreBookingId = null
    ): bool {
        $room = Room::find($roomId);
        if (! $room || $room->room_status === RoomStatus::INACTIVE || $room->room_status === RoomStatus::MAINTENANCE) {
            return false;
        }

        $hasOverlap = Booking::query()
            ->where('room_id', $roomId)
            ->when($ignoreBookingId, fn ($q) => $q->where('id', '!=', $ignoreBookingId))
            ->where(function ($query) {
                $query->whereIn('booking_status', [
                    BookingStatus::CONFIRMED->value,
                    BookingStatus::CHECKED_IN->value,
                ])->orWhere(function ($q) {
                    $q->where('booking_status', BookingStatus::PENDING->value)
                        ->where(function ($holdQuery) {
                            $holdQuery->whereNull('hold_expires_at')
                                ->orWhere('hold_expires_at', '>', now());
                        });
                });
            })
            ->where('check_in_date', '<', $checkOutDate)
            ->where('check_out_date', '>', $checkInDate)
            ->exists();

        return ! $hasOverlap;
    }

    /**
     * Get available rooms for a date range with estimated total price.
     *
     * @return Collection<int, Room>
     */
    public function getAvailableRooms(
        string $checkInDate,
        string $checkOutDate,
        ?int $roomTypeId = null,
        ?int $guests = null
    ): Collection {
        return Room::query()
            ->with('roomType')
            ->whereNotIn('room_status', [RoomStatus::INACTIVE->value, RoomStatus::MAINTENANCE->value])
            ->when($roomTypeId, fn ($q) => $q->where('room_type_id', $roomTypeId))
            ->when($guests, fn ($q) => $q->where('capacity', '>=', $guests))
            ->whereDoesntHave('bookings', function ($query) use ($checkInDate, $checkOutDate) {
                $query->where(function ($statusQuery) {
                    $statusQuery->whereIn('booking_status', [
                        BookingStatus::CONFIRMED->value,
                        BookingStatus::CHECKED_IN->value,
                    ])->orWhere(function ($q) {
                        $q->where('booking_status', BookingStatus::PENDING->value)
                            ->where(function ($holdQuery) {
                                $holdQuery->whereNull('hold_expires_at')
                                    ->orWhere('hold_expires_at', '>', now());
                            });
                    });
                })
                    ->where('check_in_date', '<', $checkOutDate)
                    ->where('check_out_date', '>', $checkInDate);
            })
            ->orderBy('floor')
            ->orderBy('room_number')
            ->get();
    }

    public function calculateNights(string $checkInDate, string $checkOutDate): int
    {
        return (int) Carbon::parse($checkInDate)->diffInDays(Carbon::parse($checkOutDate));
    }
}
