<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException;

class PaymentService
{
    public function __construct(private readonly ActivityLogService $activityLog)
    {
    }

    public function recordPayment(array $data, User $user): Payment
    {
        return DB::transaction(function () use ($data, $user) {
            if (! empty($data['idempotency_key'])) {
                $existing = Payment::where('idempotency_key', $data['idempotency_key'])->first();
                if ($existing) {
                    return $existing->load(['booking', 'receiver']);
                }
            }

            /** @var Booking $booking */
            $booking = Booking::query()->whereKey($data['booking_id'])->lockForUpdate()->firstOrFail();

            if ($booking->booking_status === BookingStatus::CANCELLED) {
                throw new ConflictHttpException('Pembayaran tidak dapat diproses untuk booking yang dibatalkan.');
            }

            $amount = (float) $data['amount'];
            $paymentType = PaymentType::from($data['payment_type']);

            if ($paymentType === PaymentType::BOOKING_PAYMENT) {
                $remaining = (float) $booking->remaining_amount;
                if ($remaining <= 0) {
                    throw new ConflictHttpException('Tagihan booking ini sudah lunas.');
                }
                if ($amount > $remaining) {
                    throw new UnprocessableEntityHttpException("Jumlah pembayaran melebihi sisa tagihan ({$remaining}).");
                }
            }

            $payment = Payment::create([
                'booking_id' => $booking->id,
                'transaction_code' => $this->generateTransactionCode(),
                'payment_type' => $paymentType,
                'payment_method' => $data['payment_method'],
                'amount' => $amount,
                'payment_status' => PaymentStatus::PAID,
                'payment_date' => now(),
                'reference_number' => $data['reference_number'] ?? null,
                'idempotency_key' => $data['idempotency_key'] ?? null,
                'received_by' => $user->id,
                'notes' => $data['notes'] ?? null,
            ]);

            if ($paymentType === PaymentType::DEPOSIT) {
                $booking->update([
                    'deposit_amount' => (float) $booking->deposit_amount + $amount,
                ]);
            } else {
                $newPaid = (float) $booking->paid_amount + $amount;
                $newRemaining = max(0, (float) $booking->total_amount - $newPaid);
                $paymentStatus = $newRemaining <= 0 ? PaymentStatus::PAID : PaymentStatus::PARTIAL;

                $booking->update([
                    'paid_amount' => $newPaid,
                    'remaining_amount' => $newRemaining,
                    'payment_status' => $paymentStatus,
                ]);
            }

            $this->activityLog->log(
                $user,
                'payment.recorded',
                "Mencatat pembayaran {$payment->transaction_code} ({$paymentType->value}) sebesar {$amount} untuk booking {$booking->booking_code}",
                $payment,
                ['booking_id' => $booking->id, 'amount' => $amount, 'type' => $paymentType->value]
            );

            return $payment->load(['booking', 'receiver']);
        });
    }

    public function refundPayment(Payment $payment, array $data, User $user): Payment
    {
        return DB::transaction(function () use ($payment, $data, $user) {
            /** @var Payment $lockedPayment */
            $lockedPayment = Payment::query()->whereKey($payment->id)->lockForUpdate()->firstOrFail();

            if ($lockedPayment->payment_status === PaymentStatus::REFUNDED) {
                throw new ConflictHttpException('Pembayaran ini sudah pernah direfund.');
            }

            if (in_array($lockedPayment->payment_type, [PaymentType::REFUND, PaymentType::DEPOSIT_REFUND], true)) {
                throw new UnprocessableEntityHttpException('Transaksi refund tidak dapat direfund kembali.');
            }

            $refundAmount = (float) ($data['amount'] ?? $lockedPayment->amount);
            if ($refundAmount > (float) $lockedPayment->amount) {
                throw new UnprocessableEntityHttpException('Nominal refund tidak boleh melebihi nominal transaksi.');
            }

            /** @var Booking $booking */
            $booking = Booking::query()->whereKey($lockedPayment->booking_id)->lockForUpdate()->firstOrFail();

            $refundType = $lockedPayment->payment_type === PaymentType::DEPOSIT
                ? PaymentType::DEPOSIT_REFUND
                : PaymentType::REFUND;

            $refundTransaction = Payment::create([
                'booking_id' => $booking->id,
                'transaction_code' => $this->generateTransactionCode(),
                'payment_type' => $refundType,
                'payment_method' => $data['payment_method'] ?? ($lockedPayment->payment_method?->value ?? PaymentMethod::CASH->value),
                'amount' => $refundAmount,
                'payment_status' => PaymentStatus::REFUNDED,
                'payment_date' => now(),
                'reference_number' => $lockedPayment->transaction_code,
                'received_by' => $user->id,
                'notes' => $data['notes'] ?? "Refund dari transaksi {$lockedPayment->transaction_code}",
            ]);

            $lockedPayment->update(['payment_status' => PaymentStatus::REFUNDED]);

            if ($lockedPayment->payment_type === PaymentType::DEPOSIT) {
                $booking->update([
                    'deposit_amount' => max(0, (float) $booking->deposit_amount - $refundAmount),
                ]);
            } else {
                $newPaid = max(0, (float) $booking->paid_amount - $refundAmount);
                $newRemaining = max(0, (float) $booking->total_amount - $newPaid);
                $paymentStatus = $newPaid <= 0 ? PaymentStatus::REFUNDED : PaymentStatus::PARTIAL;

                $booking->update([
                    'paid_amount' => $newPaid,
                    'remaining_amount' => $newRemaining,
                    'payment_status' => $paymentStatus,
                ]);
            }

            $this->activityLog->log(
                $user,
                'payment.refunded',
                "Melakukan refund {$refundTransaction->transaction_code} sebesar {$refundAmount} untuk {$lockedPayment->transaction_code}",
                $refundTransaction
            );

            return $refundTransaction->load(['booking', 'receiver']);
        });
    }

    private function generateTransactionCode(): string
    {
        return 'TRX-'.now()->format('Ymd').'-'.strtoupper(Str::random(6));
    }
}
