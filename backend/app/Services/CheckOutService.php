<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\InvoiceStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Enums\RoomStatus;
use App\Models\AdditionalCharge;
use App\Models\Booking;
use App\Models\CheckOut;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Room;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException;

class CheckOutService
{
    public function __construct(private readonly ActivityLogService $activityLog)
    {
    }

    public function getSummary(Booking $booking): array
    {
        $booking->loadMissing(['guest', 'room.roomType', 'additionalCharges', 'payments']);

        $roomCharges = (float) $booking->subtotal + (float) $booking->additional_fee;
        $additionalChargesTotal = (float) $booking->additionalCharges->sum('total_price');
        $discount = (float) $booking->discount;
        $finalTotal = max(0, $roomCharges + $additionalChargesTotal - $discount);
        $paidAmount = (float) $booking->paid_amount;
        $depositAvailable = (float) $booking->deposit_amount;
        $amountDueBeforeDeposit = max(0, $finalTotal - $paidAmount);

        $depositUsed = min($depositAvailable, $amountDueBeforeDeposit);
        $depositRefundable = max(0, $depositAvailable - $depositUsed);
        $remainingAfterDeposit = max(0, $amountDueBeforeDeposit - $depositUsed);

        return [
            'booking_id' => $booking->id,
            'booking_code' => $booking->booking_code,
            'booking_status' => $booking->booking_status?->value ?? $booking->booking_status,
            'room_charges' => $roomCharges,
            'additional_charges_total' => $additionalChargesTotal,
            'additional_charges' => $booking->additionalCharges,
            'discount' => $discount,
            'final_total' => $finalTotal,
            'paid_amount' => $paidAmount,
            'deposit_available' => $depositAvailable,
            'estimated_deposit_used' => $depositUsed,
            'estimated_deposit_refundable' => $depositRefundable,
            'remaining_balance' => $remainingAfterDeposit,
        ];
    }

    public function processCheckOut(Booking $booking, array $data, User $user): CheckOut
    {
        return DB::transaction(function () use ($booking, $data, $user) {
            if (! empty($data['idempotency_key'])) {
                $existing = CheckOut::where('idempotency_key', $data['idempotency_key'])->first();
                if ($existing) {
                    return $existing->load(['booking.invoice', 'room.roomType', 'guest', 'checkedOutBy']);
                }
            }

            /** @var Booking $lockedBooking */
            $lockedBooking = Booking::query()->whereKey($booking->id)->lockForUpdate()->firstOrFail();

            if ($lockedBooking->booking_status === BookingStatus::CHECKED_OUT || $lockedBooking->checkOut()->exists()) {
                throw new ConflictHttpException('Tamu pada booking ini sudah melakukan check-out.');
            }

            if ($lockedBooking->booking_status !== BookingStatus::CHECKED_IN) {
                throw new ConflictHttpException('Check-out hanya dapat dilakukan untuk tamu berstatus checked_in.');
            }

            /** @var Room $room */
            $room = Room::query()->whereKey($lockedBooking->room_id)->lockForUpdate()->firstOrFail();

            // Record any new additional charges submitted at check-out
            if (! empty($data['additional_charges'])) {
                foreach ($data['additional_charges'] as $charge) {
                    $qty = (int) $charge['quantity'];
                    $unitPrice = (float) $charge['unit_price'];
                    AdditionalCharge::create([
                        'booking_id' => $lockedBooking->id,
                        'description' => $charge['description'],
                        'category' => $charge['category'] ?? 'other',
                        'quantity' => $qty,
                        'unit_price' => $unitPrice,
                        'total_price' => $qty * $unitPrice,
                        'created_by' => $user->id,
                    ]);
                }
            }

            $lockedBooking->load('additionalCharges');

            $roomCharges = (float) $lockedBooking->subtotal + (float) $lockedBooking->additional_fee;
            $additionalChargesTotal = (float) $lockedBooking->additionalCharges->sum('total_price');
            $lateFee = (float) ($data['late_checkout_fee'] ?? 0);
            $discount = (float) $lockedBooking->discount;

            $finalTotal = max(0, $roomCharges + $additionalChargesTotal + $lateFee - $discount);
            $alreadyPaid = (float) $lockedBooking->paid_amount;
            $amountDue = max(0, $finalTotal - $alreadyPaid);

            $useDeposit = $data['use_deposit'] ?? true;
            $depositAvailable = (float) $lockedBooking->deposit_amount;
            $depositUsed = $useDeposit ? min($depositAvailable, $amountDue) : 0;
            $depositRefunded = max(0, $depositAvailable - $depositUsed);
            $amountAfterDeposit = max(0, $amountDue - $depositUsed);

            $paymentAtCheckout = (float) ($data['payment_amount'] ?? 0);
            $paymentMethod = $data['payment_method'] ?? PaymentMethod::CASH->value;

            if ($paymentAtCheckout < $amountAfterDeposit) {
                throw new UnprocessableEntityHttpException(
                    "Pembayaran belum mencukupi sisa tagihan sebesar {$amountAfterDeposit}."
                );
            }

            if ($paymentAtCheckout > $amountAfterDeposit) {
                throw new UnprocessableEntityHttpException(
                    "Pembayaran melebihi sisa tagihan sebesar {$amountAfterDeposit}."
                );
            }

            if ($paymentAtCheckout > 0) {
                Payment::create([
                    'booking_id' => $lockedBooking->id,
                    'transaction_code' => 'TRX-'.now()->format('Ymd').'-'.strtoupper(Str::random(6)),
                    'payment_type' => PaymentType::BOOKING_PAYMENT,
                    'payment_method' => $paymentMethod,
                    'amount' => $paymentAtCheckout,
                    'payment_status' => PaymentStatus::PAID,
                    'payment_date' => now(),
                    'received_by' => $user->id,
                    'notes' => 'Pelunasan saat check-out',
                ]);
            }

            if ($depositRefunded > 0) {
                Payment::create([
                    'booking_id' => $lockedBooking->id,
                    'transaction_code' => 'TRX-'.now()->format('Ymd').'-'.strtoupper(Str::random(6)),
                    'payment_type' => PaymentType::DEPOSIT_REFUND,
                    'payment_method' => $paymentMethod,
                    'amount' => $depositRefunded,
                    'payment_status' => PaymentStatus::REFUNDED,
                    'payment_date' => now(),
                    'received_by' => $user->id,
                    'notes' => 'Pengembalian sisa deposit saat check-out',
                ]);
            }

            $totalPaidFinal = $alreadyPaid + $depositUsed + $paymentAtCheckout;

            $checkOut = CheckOut::create([
                'booking_id' => $lockedBooking->id,
                'room_id' => $room->id,
                'guest_id' => $lockedBooking->guest_id,
                'actual_check_out_at' => now(),
                'room_charges' => $roomCharges,
                'additional_charges_total' => $additionalChargesTotal,
                'late_checkout_fee' => $lateFee,
                'discount_amount' => $discount,
                'final_total' => $finalTotal,
                'deposit_used' => $depositUsed,
                'deposit_refunded' => $depositRefunded,
                'deposit_refunded_at' => $depositRefunded > 0 ? now() : null,
                'amount_paid_at_checkout' => $paymentAtCheckout,
                'remaining_balance' => 0,
                'idempotency_key' => $data['idempotency_key'] ?? null,
                'notes' => $data['notes'] ?? null,
                'checked_out_by' => $user->id,
            ]);

            $lockedBooking->update([
                'total_amount' => $finalTotal,
                'paid_amount' => $totalPaidFinal,
                'remaining_amount' => 0,
                'booking_status' => BookingStatus::CHECKED_OUT,
                'payment_status' => PaymentStatus::PAID,
            ]);

            $room->update([
                'room_status' => RoomStatus::CLEANING,
            ]);

            $this->createInvoice($lockedBooking, $checkOut, $user);

            $this->activityLog->log(
                $user,
                'check_out.processed',
                "Check-out booking {$lockedBooking->booking_code} di kamar {$room->room_number}",
                $checkOut,
                ['final_total' => $finalTotal, 'deposit_refunded' => $depositRefunded]
            );

            return $checkOut->load(['booking.invoice', 'room.roomType', 'guest', 'checkedOutBy']);
        });
    }

    private function createInvoice(Booking $booking, CheckOut $checkOut, User $user): Invoice
    {
        $lineItems = [
            [
                'description' => "Biaya Kamar ({$booking->total_nights} malam)",
                'quantity' => $booking->total_nights,
                'unit_price' => (float) $booking->price_per_night,
                'total' => (float) $booking->subtotal,
            ],
        ];

        if ((float) $booking->additional_fee > 0) {
            $lineItems[] = [
                'description' => 'Biaya Tambahan Booking',
                'quantity' => 1,
                'unit_price' => (float) $booking->additional_fee,
                'total' => (float) $booking->additional_fee,
            ];
        }

        foreach ($booking->additionalCharges as $charge) {
            $lineItems[] = [
                'description' => $charge->description,
                'quantity' => $charge->quantity,
                'unit_price' => (float) $charge->unit_price,
                'total' => (float) $charge->total_price,
            ];
        }

        if ((float) $checkOut->late_checkout_fee > 0) {
            $lineItems[] = [
                'description' => 'Denda Keterlambatan Check-out',
                'quantity' => 1,
                'unit_price' => (float) $checkOut->late_checkout_fee,
                'total' => (float) $checkOut->late_checkout_fee,
            ];
        }

        $nextId = ((int) Invoice::max('id')) + 1;
        $invoiceNumber = 'INV-'.now()->format('Ym').'-'.str_pad((string) $nextId, 6, '0', STR_PAD_LEFT);

        return Invoice::create([
            'invoice_number' => $invoiceNumber,
            'booking_id' => $booking->id,
            'guest_id' => $booking->guest_id,
            'subtotal' => $checkOut->room_charges,
            'additional_charges' => $checkOut->additional_charges_total,
            'late_fee' => $checkOut->late_checkout_fee,
            'discount' => $checkOut->discount_amount,
            'total_amount' => $checkOut->final_total,
            'paid_amount' => $booking->paid_amount,
            'deposit_amount' => $booking->deposit_amount,
            'deposit_used' => $checkOut->deposit_used,
            'deposit_refunded' => $checkOut->deposit_refunded,
            'remaining_amount' => 0,
            'status' => InvoiceStatus::PAID,
            'issued_at' => now(),
            'issued_by' => $user->id,
            'line_items' => $lineItems,
        ]);
    }
}
