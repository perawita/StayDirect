<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Payment\RefundPaymentRequest;
use App\Http\Requests\Payment\StorePaymentRequest;
use App\Http\Resources\PaymentResource;
use App\Models\Booking;
use App\Models\Payment;
use App\Services\PaymentService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly PaymentService $paymentService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $payments = Payment::query()
            ->with(['booking', 'receiver'])
            ->when($request->filled('payment_type'), fn ($q) => $q->where('payment_type', $request->string('payment_type')->toString()))
            ->when($request->filled('payment_method'), fn ($q) => $q->where('payment_method', $request->string('payment_method')->toString()))
            ->when($request->filled('payment_status'), fn ($q) => $q->where('payment_status', $request->string('payment_status')->toString()))
            ->when($request->filled('search'), function ($q) use ($request) {
                $search = $request->string('search')->toString();
                $q->where('transaction_code', 'like', "%{$search}%")
                    ->orWhereHas('booking', fn ($b) => $b->where('booking_code', 'like', "%{$search}%"));
            })
            ->latest('payment_date')
            ->paginate($request->integer('per_page', 15));

        return $this->successResponse([
            'items' => PaymentResource::collection($payments->items()),
            'meta' => [
                'current_page' => $payments->currentPage(),
                'last_page' => $payments->lastPage(),
                'per_page' => $payments->perPage(),
                'total' => $payments->total(),
            ],
        ], 'Daftar pembayaran.');
    }

    public function store(StorePaymentRequest $request): JsonResponse
    {
        $payment = $this->paymentService->recordPayment($request->validated(), $request->user());

        return $this->successResponse(new PaymentResource($payment), 'Pembayaran berhasil dicatat.', 201);
    }

    public function show(Payment $payment): JsonResponse
    {
        $payment->load(['booking.guest', 'receiver']);

        return $this->successResponse(new PaymentResource($payment), 'Detail pembayaran.');
    }

    public function byBooking(Booking $booking): JsonResponse
    {
        $payments = $booking->payments()->with('receiver')->latest('payment_date')->get();

        return $this->successResponse([
            'booking_code' => $booking->booking_code,
            'total_amount' => (float) $booking->total_amount,
            'paid_amount' => (float) $booking->paid_amount,
            'remaining_amount' => (float) $booking->remaining_amount,
            'deposit_amount' => (float) $booking->deposit_amount,
            'payments' => PaymentResource::collection($payments),
        ], 'Riwayat pembayaran booking.');
    }

    public function refund(RefundPaymentRequest $request, Payment $payment): JsonResponse
    {
        $refund = $this->paymentService->refundPayment($payment, $request->validated(), $request->user());

        return $this->successResponse(new PaymentResource($refund), 'Refund pembayaran berhasil diproses.', 201);
    }
}
