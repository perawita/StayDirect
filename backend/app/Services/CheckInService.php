<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Enums\RoomStatus;
use App\Models\Booking;
use App\Models\CheckIn;
use App\Models\Payment;
use App\Models\Room;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException;

class CheckInService
{
    public function __construct(private readonly ActivityLogService $activityLog)
    {
    }

    public function processCheckIn(Booking $booking, array $data, User $user): CheckIn
    {
        return DB::transaction(function () use ($booking, $data, $user) {
            /** @var Booking $lockedBooking */
            $lockedBooking = Booking::query()->whereKey($booking->id)->lockForUpdate()->firstOrFail();

            if ($lockedBooking->booking_status === BookingStatus::CHECKED_IN || $lockedBooking->checkIn()->exists()) {
                throw new ConflictHttpException('Tamu pada booking ini sudah melakukan check-in.');
            }

            if (! in_array($lockedBooking->booking_status, [BookingStatus::PENDING, BookingStatus::CONFIRMED], true)) {
                throw new ConflictHttpException('Status booking tidak valid untuk proses check-in.');
            }

            if ($lockedBooking->check_in_date->isAfter(today()) && empty($data['allow_early_check_in'])) {
                throw new UnprocessableEntityHttpException('Check-in lebih awal tidak diizinkan tanpa persetujuan early check-in.');
            }

            /** @var Room|null $room */
            $room = Room::query()->whereKey($lockedBooking->room_id)->lockForUpdate()->first();
            if (! $room) {
                throw new UnprocessableEntityHttpException('Booking tidak memiliki kamar yang valid.');
            }

            if ($room->room_status !== RoomStatus::AVAILABLE) {
                throw new ConflictHttpException("Kamar {$room->room_number} belum siap digunakan (status: {$room->room_status->value}).");
            }

            if ($lockedBooking->total_guests > $room->capacity) {
                throw new UnprocessableEntityHttpException('Jumlah tamu melebihi kapasitas kamar.');
            }

            $depositAmount = (float) ($data['deposit_amount'] ?? 0);
            if ($depositAmount > 0) {
                Payment::create([
                    'booking_id' => $lockedBooking->id,
                    'transaction_code' => 'TRX-'.strtoupper(Str::random(10)),
                    'payment_type' => PaymentType::DEPOSIT,
                    'payment_method' => $data['deposit_payment_method'] ?? PaymentMethod::CASH->value,
                    'amount' => $depositAmount,
                    'payment_status' => PaymentStatus::PAID,
                    'payment_date' => now(),
                    'received_by' => $user->id,
                    'notes' => 'Deposit jaminan saat check-in',
                ]);
            }

            $checkIn = CheckIn::create([
                'booking_id' => $lockedBooking->id,
                'room_id' => $room->id,
                'guest_id' => $lockedBooking->guest_id,
                'actual_check_in_at' => now(),
                'identity_verified' => true,
                'verified_identity_type' => $data['verified_identity_type'] ?? $lockedBooking->guest?->identity_type?->value,
                'verified_identity_number' => $data['verified_identity_number'] ?? $lockedBooking->guest?->identity_number,
                'deposit_amount' => $depositAmount,
                'notes' => $data['notes'] ?? null,
                'checked_in_by' => $user->id,
            ]);

            $lockedBooking->update([
                'booking_status' => BookingStatus::CHECKED_IN,
                'deposit_amount' => (float) $lockedBooking->deposit_amount + $depositAmount,
                'hold_expires_at' => null,
            ]);

            $room->update([
                'room_status' => RoomStatus::OCCUPIED,
            ]);

            $this->activityLog->log(
                $user,
                'check_in.processed',
                "Check-in booking {$lockedBooking->booking_code} di kamar {$room->room_number}",
                $checkIn,
                ['booking_id' => $lockedBooking->id, 'room_id' => $room->id, 'deposit_amount' => $depositAmount]
            );

            return $checkIn->load(['booking', 'room.roomType', 'guest', 'checkedInBy']);
        });
    }
}
