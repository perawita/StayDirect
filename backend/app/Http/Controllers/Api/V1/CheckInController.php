<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\CheckIn\ProcessCheckInRequest;
use App\Http\Resources\BookingResource;
use App\Http\Resources\CheckInResource;
use App\Models\Booking;
use App\Models\CheckIn;
use App\Services\CheckInService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CheckInController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly CheckInService $checkInService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $checkIns = CheckIn::query()
            ->with(['booking', 'room.roomType', 'guest', 'checkedInBy'])
            ->when($request->filled('search'), function ($q) use ($request) {
                $search = $request->string('search')->toString();
                $q->whereHas('booking', fn ($b) => $b->where('booking_code', 'like', "%{$search}%"))
                    ->orWhereHas('guest', fn ($g) => $g->where('name', 'like', "%{$search}%"));
            })
            ->when($request->filled('date'), fn ($q) => $q->whereDate('actual_check_in_at', $request->string('date')->toString()))
            ->latest('actual_check_in_at')
            ->paginate($request->integer('per_page', 15));

        return $this->successResponse([
            'items' => CheckInResource::collection($checkIns->items()),
            'meta' => [
                'current_page' => $checkIns->currentPage(),
                'last_page' => $checkIns->lastPage(),
                'per_page' => $checkIns->perPage(),
                'total' => $checkIns->total(),
            ],
        ], 'Riwayat check-in.');
    }

    public function today(Request $request): JsonResponse
    {
        $bookings = Booking::query()
            ->with(['guest', 'room.roomType'])
            ->whereDate('check_in_date', today())
            ->whereIn('booking_status', [BookingStatus::PENDING->value, BookingStatus::CONFIRMED->value])
            ->when($request->filled('booking_code'), fn ($q) => $q->where('booking_code', 'like', '%'.$request->string('booking_code').'%'))
            ->orderBy('check_in_date')
            ->paginate($request->integer('per_page', 15));

        return $this->successResponse([
            'items' => BookingResource::collection($bookings->items()),
            'meta' => [
                'current_page' => $bookings->currentPage(),
                'last_page' => $bookings->lastPage(),
                'per_page' => $bookings->perPage(),
                'total' => $bookings->total(),
            ],
        ], 'Jadwal check-in hari ini.');
    }

    public function store(ProcessCheckInRequest $request, Booking $booking): JsonResponse
    {
        $checkIn = $this->checkInService->processCheckIn($booking, $request->validated(), $request->user());

        return $this->successResponse(new CheckInResource($checkIn), 'Check-in berhasil diproses.', 201);
    }
}
