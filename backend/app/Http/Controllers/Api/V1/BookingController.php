<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Booking\CancelBookingRequest;
use App\Http\Requests\Booking\StoreBookingRequest;
use App\Http\Requests\Booking\UpdateBookingRequest;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use App\Services\BookingService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly BookingService $bookingService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $bookings = Booking::query()
            ->with(['guest', 'room.roomType'])
            ->when($request->filled('search'), function ($q) use ($request) {
                $search = $request->string('search')->toString();
                $q->where(function ($sub) use ($search) {
                    $sub->where('booking_code', 'like', "%{$search}%")
                        ->orWhereHas('guest', fn ($g) => $g->where('name', 'like', "%{$search}%")->orWhere('phone', 'like', "%{$search}%"))
                        ->orWhereHas('room', fn ($r) => $r->where('room_number', 'like', "%{$search}%"));
                });
            })
            ->when($request->filled('booking_status'), fn ($q) => $q->where('booking_status', $request->string('booking_status')->toString()))
            ->when($request->filled('payment_status'), fn ($q) => $q->where('payment_status', $request->string('payment_status')->toString()))
            ->when($request->filled('room_type_id'), fn ($q) => $q->whereHas('room', fn ($r) => $r->where('room_type_id', $request->integer('room_type_id'))))
            ->when($request->filled('check_in_date'), fn ($q) => $q->whereDate('check_in_date', '>=', $request->string('check_in_date')->toString()))
            ->when($request->filled('check_out_date'), fn ($q) => $q->whereDate('check_out_date', '<=', $request->string('check_out_date')->toString()))
            ->orderBy($request->string('sort_by', 'created_at')->toString(), $request->string('sort_dir', 'desc')->toString() === 'asc' ? 'asc' : 'desc')
            ->paginate($request->integer('per_page', 15));

        return $this->successResponse([
            'items' => BookingResource::collection($bookings->items()),
            'meta' => [
                'current_page' => $bookings->currentPage(),
                'last_page' => $bookings->lastPage(),
                'per_page' => $bookings->perPage(),
                'total' => $bookings->total(),
            ],
        ], 'Daftar booking.');
    }

    public function store(StoreBookingRequest $request): JsonResponse
    {
        $booking = $this->bookingService->createBooking($request->validated(), $request->user());

        return $this->successResponse(new BookingResource($booking), 'Booking berhasil dibuat.', 201);
    }

    public function show(Booking $booking): JsonResponse
    {
        $booking->load(['guest', 'room.roomType', 'payments', 'additionalCharges', 'checkIn', 'checkOut', 'invoice']);

        return $this->successResponse(new BookingResource($booking), 'Detail booking.');
    }

    public function update(UpdateBookingRequest $request, Booking $booking): JsonResponse
    {
        $updated = $this->bookingService->updateBooking($booking, $request->validated(), $request->user());

        return $this->successResponse(new BookingResource($updated), 'Booking berhasil diperbarui.');
    }

    public function confirm(Request $request, Booking $booking): JsonResponse
    {
        $confirmed = $this->bookingService->confirmBooking($booking, $request->user());

        return $this->successResponse(new BookingResource($confirmed), 'Booking berhasil dikonfirmasi.');
    }

    public function cancel(CancelBookingRequest $request, Booking $booking): JsonResponse
    {
        $cancelled = $this->bookingService->cancelBooking($booking, $request->validated('reason'), $request->user());

        return $this->successResponse(new BookingResource($cancelled), 'Booking berhasil dibatalkan.');
    }
}
