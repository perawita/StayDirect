<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Enums\RoomStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\BookingResource;
use App\Http\Resources\CheckInResource;
use App\Http\Resources\CheckOutResource;
use App\Http\Resources\PaymentResource;
use App\Models\Booking;
use App\Models\CheckIn;
use App\Models\CheckOut;
use App\Models\Payment;
use App\Models\Room;
use App\Support\ApiResponse;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    use ApiResponse;

    private function resolveDateRange(Request $request): array
    {
        $period = $request->string('period', 'month')->toString();

        return match ($period) {
            'today' => [today()->startOfDay(), today()->endOfDay()],
            'week' => [now()->startOfWeek(), now()->endOfWeek()],
            'year' => [now()->startOfYear(), now()->endOfYear()],
            'custom' => [
                Carbon::parse($request->string('start_date', today()->toDateString())->toString())->startOfDay(),
                Carbon::parse($request->string('end_date', today()->toDateString())->toString())->endOfDay(),
            ],
            default => [now()->startOfMonth(), now()->endOfMonth()],
        };
    }

    public function bookings(Request $request): JsonResponse
    {
        [$start, $end] = $this->resolveDateRange($request);

        $bookings = Booking::with(['guest', 'room.roomType'])
            ->whereBetween('created_at', [$start, $end])
            ->when($request->filled('booking_status'), fn ($q) => $q->where('booking_status', $request->string('booking_status')->toString()))
            ->latest()
            ->paginate($request->integer('per_page', 20));

        return $this->successResponse([
            'period' => ['start' => $start->toDateString(), 'end' => $end->toDateString()],
            'summary' => [
                'total_bookings' => $bookings->total(),
            ],
            'items' => BookingResource::collection($bookings->items()),
            'meta' => [
                'current_page' => $bookings->currentPage(),
                'last_page' => $bookings->lastPage(),
                'per_page' => $bookings->perPage(),
                'total' => $bookings->total(),
            ],
        ], 'Laporan booking.');
    }

    public function revenue(Request $request): JsonResponse
    {
        [$start, $end] = $this->resolveDateRange($request);

        $payments = Payment::query()
            ->whereBetween('payment_date', [$start, $end])
            ->where('payment_status', PaymentStatus::PAID->value)
            ->get();

        $bookingRevenue = (float) $payments->where('payment_type', PaymentType::BOOKING_PAYMENT)->sum('amount');
        $depositCollected = (float) $payments->where('payment_type', PaymentType::DEPOSIT)->sum('amount');

        $refunds = (float) Payment::query()
            ->whereBetween('payment_date', [$start, $end])
            ->whereIn('payment_type', [PaymentType::REFUND->value, PaymentType::DEPOSIT_REFUND->value])
            ->sum('amount');

        $byMethod = $payments->where('payment_type', PaymentType::BOOKING_PAYMENT)
            ->groupBy(fn ($p) => $p->payment_method?->value ?? $p->payment_method)
            ->map(fn ($group) => (float) $group->sum('amount'));

        return $this->successResponse([
            'period' => ['start' => $start->toDateString(), 'end' => $end->toDateString()],
            'total_booking_revenue' => $bookingRevenue,
            'total_deposit_collected' => $depositCollected,
            'total_refunds' => $refunds,
            'net_revenue' => max(0, $bookingRevenue - $refunds),
            'by_payment_method' => $byMethod,
        ], 'Laporan pendapatan.');
    }

    public function occupancy(Request $request): JsonResponse
    {
        [$start, $end] = $this->resolveDateRange($request);
        $totalRooms = max(1, Room::where('room_status', '!=', RoomStatus::INACTIVE->value)->count());
        $days = max(1, (int) $start->diffInDays($end) + 1);
        $availableRoomNights = $totalRooms * $days;

        $bookedNights = (int) Booking::query()
            ->whereIn('booking_status', [BookingStatus::CONFIRMED->value, BookingStatus::CHECKED_IN->value, BookingStatus::CHECKED_OUT->value])
            ->whereDate('check_in_date', '<=', $end->toDateString())
            ->whereDate('check_out_date', '>', $start->toDateString())
            ->sum('total_nights');

        return $this->successResponse([
            'period' => ['start' => $start->toDateString(), 'end' => $end->toDateString()],
            'total_active_rooms' => $totalRooms,
            'total_days' => $days,
            'available_room_nights' => $availableRoomNights,
            'occupied_room_nights' => $bookedNights,
            'occupancy_percentage' => round(min(100, ($bookedNights / $availableRoomNights) * 100), 2),
        ], 'Laporan okupansi.');
    }

    public function payments(Request $request): JsonResponse
    {
        [$start, $end] = $this->resolveDateRange($request);

        $payments = Payment::with(['booking', 'receiver'])
            ->whereBetween('payment_date', [$start, $end])
            ->latest('payment_date')
            ->paginate($request->integer('per_page', 20));

        return $this->successResponse([
            'period' => ['start' => $start->toDateString(), 'end' => $end->toDateString()],
            'items' => PaymentResource::collection($payments->items()),
            'meta' => [
                'current_page' => $payments->currentPage(),
                'last_page' => $payments->lastPage(),
                'per_page' => $payments->perPage(),
                'total' => $payments->total(),
            ],
        ], 'Laporan pembayaran.');
    }

    public function checkIns(Request $request): JsonResponse
    {
        [$start, $end] = $this->resolveDateRange($request);

        $checkIns = CheckIn::with(['booking', 'room.roomType', 'guest', 'checkedInBy'])
            ->whereBetween('actual_check_in_at', [$start, $end])
            ->latest('actual_check_in_at')
            ->paginate($request->integer('per_page', 20));

        return $this->successResponse([
            'period' => ['start' => $start->toDateString(), 'end' => $end->toDateString()],
            'items' => CheckInResource::collection($checkIns->items()),
            'meta' => [
                'current_page' => $checkIns->currentPage(),
                'last_page' => $checkIns->lastPage(),
                'per_page' => $checkIns->perPage(),
                'total' => $checkIns->total(),
            ],
        ], 'Laporan check-in.');
    }

    public function checkOuts(Request $request): JsonResponse
    {
        [$start, $end] = $this->resolveDateRange($request);

        $checkOuts = CheckOut::with(['booking', 'room.roomType', 'guest', 'checkedOutBy'])
            ->whereBetween('actual_check_out_at', [$start, $end])
            ->latest('actual_check_out_at')
            ->paginate($request->integer('per_page', 20));

        return $this->successResponse([
            'period' => ['start' => $start->toDateString(), 'end' => $end->toDateString()],
            'items' => CheckOutResource::collection($checkOuts->items()),
            'meta' => [
                'current_page' => $checkOuts->currentPage(),
                'last_page' => $checkOuts->lastPage(),
                'per_page' => $checkOuts->perPage(),
                'total' => $checkOuts->total(),
            ],
        ], 'Laporan check-out.');
    }
}
