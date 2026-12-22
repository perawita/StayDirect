<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Enums\RoomStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\Room;
use App\Support\ApiResponse;
use Carbon\CarbonPeriod;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    use ApiResponse;

    public function summary(): JsonResponse
    {
        $roomCounts = Room::query()
            ->selectRaw('room_status, COUNT(*) as total')
            ->groupBy('room_status')
            ->pluck('total', 'room_status');

        $totalRooms = (int) $roomCounts->sum();
        $availableRooms = (int) ($roomCounts[RoomStatus::AVAILABLE->value] ?? 0);
        $occupiedRooms = (int) ($roomCounts[RoomStatus::OCCUPIED->value] ?? 0);
        $cleaningRooms = (int) ($roomCounts[RoomStatus::CLEANING->value] ?? 0);
        $maintenanceRooms = (int) ($roomCounts[RoomStatus::MAINTENANCE->value] ?? 0);

        $activeRooms = max(1, $totalRooms - (int) ($roomCounts[RoomStatus::INACTIVE->value] ?? 0));
        $occupancyRate = $totalRooms > 0 ? round(($occupiedRooms / $activeRooms) * 100, 2) : 0;

        $bookingCounts = Booking::query()
            ->selectRaw('booking_status, COUNT(*) as total')
            ->groupBy('booking_status')
            ->pluck('total', 'booking_status');

        $checkInsToday = Booking::whereDate('check_in_date', today())
            ->whereIn('booking_status', [BookingStatus::PENDING->value, BookingStatus::CONFIRMED->value])
            ->count();

        $checkOutsToday = Booking::whereDate('check_out_date', today())
            ->where('booking_status', BookingStatus::CHECKED_IN->value)
            ->count();

        $stayingGuests = (int) Booking::where('booking_status', BookingStatus::CHECKED_IN->value)
            ->sum('total_guests');

        $revenueToday = (float) Payment::whereDate('payment_date', today())
            ->where('payment_type', PaymentType::BOOKING_PAYMENT->value)
            ->where('payment_status', PaymentStatus::PAID->value)
            ->sum('amount');

        $revenueThisMonth = (float) Payment::whereYear('payment_date', now()->year)
            ->whereMonth('payment_date', now()->month)
            ->where('payment_type', PaymentType::BOOKING_PAYMENT->value)
            ->where('payment_status', PaymentStatus::PAID->value)
            ->sum('amount');

        return $this->successResponse([
            'rooms' => [
                'total' => $totalRooms,
                'available' => $availableRooms,
                'occupied' => $occupiedRooms,
                'cleaning' => $cleaningRooms,
                'maintenance' => $maintenanceRooms,
                'occupancy_percentage' => $occupancyRate,
            ],
            'bookings' => [
                'total' => (int) $bookingCounts->sum(),
                'pending' => (int) ($bookingCounts[BookingStatus::PENDING->value] ?? 0),
                'confirmed' => (int) ($bookingCounts[BookingStatus::CONFIRMED->value] ?? 0),
                'checked_in' => (int) ($bookingCounts[BookingStatus::CHECKED_IN->value] ?? 0),
                'check_ins_today' => $checkInsToday,
                'check_outs_today' => $checkOutsToday,
                'staying_guests' => $stayingGuests,
            ],
            'revenue' => [
                'today' => $revenueToday,
                'this_month' => $revenueThisMonth,
            ],
        ], 'Ringkasan dashboard hotel.');
    }

    public function revenue(Request $request): JsonResponse
    {
        $days = min(90, max(1, $request->integer('days', 7)));
        $startDate = now()->subDays($days - 1)->startOfDay();
        $endDate = now()->endOfDay();

        $payments = Payment::query()
            ->whereBetween('payment_date', [$startDate, $endDate])
            ->where('payment_type', PaymentType::BOOKING_PAYMENT->value)
            ->where('payment_status', PaymentStatus::PAID->value)
            ->get(['payment_date', 'amount'])
            ->groupBy(fn ($p) => $p->payment_date->toDateString());

        $series = [];
        foreach (CarbonPeriod::create($startDate, $endDate) as $date) {
            $key = $date->toDateString();
            $series[] = [
                'date' => $key,
                'total' => (float) ($payments->get($key)?->sum('amount') ?? 0),
            ];
        }

        return $this->successResponse([
            'days' => $days,
            'total_revenue' => array_sum(array_column($series, 'total')),
            'series' => $series,
        ], 'Grafik pendapatan.');
    }

    public function occupancy(Request $request): JsonResponse
    {
        $days = min(30, max(1, $request->integer('days', 7)));
        $totalActiveRooms = max(1, Room::where('room_status', '!=', RoomStatus::INACTIVE->value)->count());
        $startDate = now()->subDays($days - 1)->startOfDay();
        $endDate = now()->endOfDay();

        $bookings = Booking::query()
            ->whereIn('booking_status', [BookingStatus::CONFIRMED->value, BookingStatus::CHECKED_IN->value, BookingStatus::CHECKED_OUT->value])
            ->whereDate('check_in_date', '<=', $endDate->toDateString())
            ->whereDate('check_out_date', '>', $startDate->toDateString())
            ->get(['room_id', 'check_in_date', 'check_out_date']);

        $series = [];
        foreach (CarbonPeriod::create($startDate, $endDate) as $date) {
            $day = $date->toDateString();
            $occupied = $bookings->filter(function ($b) use ($day) {
                return $b->check_in_date->toDateString() <= $day && $b->check_out_date->toDateString() > $day;
            })->pluck('room_id')->unique()->count();

            $series[] = [
                'date' => $day,
                'occupied_rooms' => $occupied,
                'total_rooms' => $totalActiveRooms,
                'occupancy_percentage' => round(($occupied / $totalActiveRooms) * 100, 2),
            ];
        }

        return $this->successResponse([
            'days' => $days,
            'series' => $series,
        ], 'Grafik okupansi kamar.');
    }

    public function recentBookings(Request $request): JsonResponse
    {
        $limit = min(50, max(1, $request->integer('limit', 10)));
        $bookings = Booking::with(['guest', 'room.roomType'])->latest()->limit($limit)->get();

        return $this->successResponse(BookingResource::collection($bookings), 'Booking terbaru.');
    }

    public function checkInsToday(): JsonResponse
    {
        $bookings = Booking::with(['guest', 'room.roomType'])
            ->whereDate('check_in_date', today())
            ->whereIn('booking_status', [BookingStatus::PENDING->value, BookingStatus::CONFIRMED->value])
            ->get();

        return $this->successResponse(BookingResource::collection($bookings), 'Daftar tamu akan check-in hari ini.');
    }

    public function checkOutsToday(): JsonResponse
    {
        $bookings = Booking::with(['guest', 'room.roomType'])
            ->whereDate('check_out_date', today())
            ->where('booking_status', BookingStatus::CHECKED_IN->value)
            ->get();

        return $this->successResponse(BookingResource::collection($bookings), 'Daftar tamu akan check-out hari ini.');
    }
}
