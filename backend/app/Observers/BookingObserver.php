<?php

namespace App\Observers;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\CalendarBlock;
use App\Services\CalendarSyncService;

class BookingObserver
{
    public function __construct(private readonly CalendarSyncService $syncService) {}

    public function saved(Booking $booking): void
    {
        $status = $booking->booking_status instanceof BookingStatus
            ? $booking->booking_status->value
            : (string) $booking->booking_status;

        if ($status === BookingStatus::CANCELLED->value) {
            CalendarBlock::where('booking_id', $booking->id)->delete();
            return;
        }

        $this->syncService->syncWebBookingBlock($booking);
    }

    public function deleted(Booking $booking): void
    {
        CalendarBlock::where('booking_id', $booking->id)->delete();
    }
}
