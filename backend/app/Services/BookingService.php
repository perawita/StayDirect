<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Enums\RoomStatus;
use App\Models\Booking;
use App\Models\Room;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException;

class BookingService
{
    public function __construct(
        private readonly RoomAvailabilityService $availabilityService,
        private readonly ActivityLogService $activityLog
    ) {
    }

    public function createBooking(array $data, ?User $user): Booking
    {
        return DB::transaction(function () use ($data, $user) {
            /** @var Room $room */
            $room = Room::query()->whereKey($data['room_id'])->lockForUpdate()->firstOrFail();

            if ($room->room_status === RoomStatus::INACTIVE || $room->room_status === RoomStatus::MAINTENANCE) {
                throw new ConflictHttpException('Kamar sedang tidak tersedia atau dalam maintenance.');
            }

            if ((int) $data['total_guests'] > $room->capacity) {
                throw new UnprocessableEntityHttpException('Jumlah tamu melebihi kapasitas kamar.');
            }

            if (! $this->availabilityService->isRoomAvailable($room->id, $data['check_in_date'], $data['check_out_date'])) {
                throw new ConflictHttpException('Kamar tidak tersedia pada tanggal tersebut.');
            }

            $nights = $this->availabilityService->calculateNights($data['check_in_date'], $data['check_out_date']);
            if ($nights < 1) {
                throw new UnprocessableEntityHttpException('Tanggal check-out harus lebih besar dari tanggal check-in.');
            }

            $pricePerNight = (float) $room->price_per_night;
            $subtotal = $pricePerNight * $nights;
            $additionalFee = (float) ($data['additional_fee'] ?? 0);
            $discount = (float) ($data['discount'] ?? 0);
            $totalAmount = max(0, $subtotal + $additionalFee - $discount);

            $booking = Booking::create([
                'booking_code' => $this->generateBookingCode(),
                'guest_id' => $data['guest_id'],
                'room_id' => $room->id,
                'check_in_date' => $data['check_in_date'],
                'check_out_date' => $data['check_out_date'],
                'total_nights' => $nights,
                'total_guests' => $data['total_guests'],
                'price_per_night' => $pricePerNight,
                'subtotal' => $subtotal,
                'additional_fee' => $additionalFee,
                'discount' => $discount,
                'total_amount' => $totalAmount,
                'paid_amount' => 0,
                'remaining_amount' => $totalAmount,
                'deposit_amount' => 0,
                'booking_status' => BookingStatus::PENDING,
                'payment_status' => PaymentStatus::UNPAID,
                'hold_expires_at' => now()->addHours(2),
                'notes' => $data['notes'] ?? null,
                'created_by' => $user?->id,
            ]);

            $this->activityLog->log(
                $user,
                'booking.created',
                "Membuat booking {$booking->booking_code}",
                $booking,
                ['room_id' => $room->id, 'total_amount' => $totalAmount]
            );

            return $booking->load(['guest', 'room.roomType']);
        });
    }

    public function updateBooking(Booking $booking, array $data, ?User $user): Booking
    {
        return DB::transaction(function () use ($booking, $data, $user) {
            /** @var Booking $lockedBooking */
            $lockedBooking = Booking::query()->whereKey($booking->id)->lockForUpdate()->firstOrFail();

            if (! in_array($lockedBooking->booking_status, [BookingStatus::PENDING, BookingStatus::CONFIRMED], true)) {
                throw new ConflictHttpException('Booking yang sudah check-in, selesai, atau dibatalkan tidak dapat diubah.');
            }

            $roomId = $data['room_id'] ?? $lockedBooking->room_id;
            $checkInDate = $data['check_in_date'] ?? $lockedBooking->check_in_date->toDateString();
            $checkOutDate = $data['check_out_date'] ?? $lockedBooking->check_out_date->toDateString();
            $totalGuests = (int) ($data['total_guests'] ?? $lockedBooking->total_guests);

            if ($checkOutDate <= $checkInDate) {
                throw new UnprocessableEntityHttpException('Tanggal check-out harus lebih besar dari tanggal check-in.');
            }

            /** @var Room $room */
            $room = Room::query()->whereKey($roomId)->lockForUpdate()->firstOrFail();

            if ($totalGuests > $room->capacity) {
                throw new UnprocessableEntityHttpException('Jumlah tamu melebihi kapasitas kamar.');
            }

            if (! $this->availabilityService->isRoomAvailable($room->id, $checkInDate, $checkOutDate, $lockedBooking->id)) {
                throw new ConflictHttpException('Kamar tidak tersedia pada tanggal tersebut.');
            }

            $nights = $this->availabilityService->calculateNights($checkInDate, $checkOutDate);
            $pricePerNight = $roomId !== $lockedBooking->room_id
                ? (float) $room->price_per_night
                : (float) $lockedBooking->price_per_night;

            $subtotal = $pricePerNight * $nights;
            $additionalFee = (float) ($data['additional_fee'] ?? $lockedBooking->additional_fee);
            $discount = (float) ($data['discount'] ?? $lockedBooking->discount);
            $totalAmount = max(0, $subtotal + $additionalFee - $discount);
            $remainingAmount = max(0, $totalAmount - (float) $lockedBooking->paid_amount);

            $lockedBooking->update([
                'guest_id' => $data['guest_id'] ?? $lockedBooking->guest_id,
                'room_id' => $room->id,
                'check_in_date' => $checkInDate,
                'check_out_date' => $checkOutDate,
                'total_nights' => $nights,
                'total_guests' => $totalGuests,
                'price_per_night' => $pricePerNight,
                'subtotal' => $subtotal,
                'additional_fee' => $additionalFee,
                'discount' => $discount,
                'total_amount' => $totalAmount,
                'remaining_amount' => $remainingAmount,
                'notes' => array_key_exists('notes', $data) ? $data['notes'] : $lockedBooking->notes,
            ]);

            $this->activityLog->log($user, 'booking.updated', "Memperbarui booking {$lockedBooking->booking_code}", $lockedBooking);

            return $lockedBooking->fresh(['guest', 'room.roomType']);
        });
    }

    public function confirmBooking(Booking $booking, ?User $user): Booking
    {
        return DB::transaction(function () use ($booking, $user) {
            /** @var Booking $lockedBooking */
            $lockedBooking = Booking::query()->whereKey($booking->id)->lockForUpdate()->firstOrFail();

            if ($lockedBooking->booking_status !== BookingStatus::PENDING) {
                throw new ConflictHttpException('Hanya booking berstatus pending yang dapat dikonfirmasi.');
            }

            if (! $this->availabilityService->isRoomAvailable(
                $lockedBooking->room_id,
                $lockedBooking->check_in_date->toDateString(),
                $lockedBooking->check_out_date->toDateString(),
                $lockedBooking->id
            )) {
                throw new ConflictHttpException('Kamar tidak lagi tersedia untuk dikonfirmasi.');
            }

            $lockedBooking->update([
                'booking_status' => BookingStatus::CONFIRMED,
                'hold_expires_at' => null,
            ]);

            $this->activityLog->log($user, 'booking.confirmed', "Mengonfirmasi booking {$lockedBooking->booking_code}", $lockedBooking);

            return $lockedBooking->fresh(['guest', 'room.roomType']);
        });
    }

    public function cancelBooking(Booking $booking, ?string $reason, ?User $user): Booking
    {
        return DB::transaction(function () use ($booking, $reason, $user) {
            /** @var Booking $lockedBooking */
            $lockedBooking = Booking::query()->whereKey($booking->id)->lockForUpdate()->firstOrFail();

            if (! in_array($lockedBooking->booking_status, [BookingStatus::PENDING, BookingStatus::CONFIRMED], true)) {
                throw new ConflictHttpException('Booking tidak dapat dibatalkan pada status saat ini.');
            }

            $lockedBooking->update([
                'booking_status' => BookingStatus::CANCELLED,
                'cancelled_reason' => $reason,
                'cancelled_at' => now(),
                'hold_expires_at' => null,
            ]);

            $this->activityLog->log(
                $user,
                'booking.cancelled',
                "Membatalkan booking {$lockedBooking->booking_code}",
                $lockedBooking,
                ['reason' => $reason]
            );

            return $lockedBooking->fresh(['guest', 'room.roomType']);
        });
    }

    private function generateBookingCode(): string
    {
        $nextId = ((int) Booking::withTrashed()->max('id')) + 1;

        return 'HTL-'.str_pad((string) $nextId, 6, '0', STR_PAD_LEFT);
    }
}
