<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\CheckOut\ProcessCheckOutRequest;
use App\Http\Resources\BookingResource;
use App\Http\Resources\CheckOutResource;
use App\Models\Booking;
use App\Models\CheckOut;
use App\Services\CheckOutService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CheckOutController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly CheckOutService $checkOutService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $checkOuts = CheckOut::query()
            ->with(['booking', 'room.roomType', 'guest', 'checkedOutBy'])
            ->when($request->filled('date'), fn ($q) => $q->whereDate('actual_check_out_at', $request->string('date')->toString()))
            ->latest('actual_check_out_at')
            ->paginate($request->integer('per_page', 15));

        return $this->successResponse([
            'items' => CheckOutResource::collection($checkOuts->items()),
            'meta' => [
                'current_page' => $checkOuts->currentPage(),
                'last_page' => $checkOuts->lastPage(),
                'per_page' => $checkOuts->perPage(),
                'total' => $checkOuts->total(),
            ],
        ], 'Riwayat check-out.');
    }

    public function today(Request $request): JsonResponse
    {
        $bookings = Booking::query()
            ->with(['guest', 'room.roomType'])
            ->where('booking_status', BookingStatus::CHECKED_IN->value)
            ->when(! $request->boolean('all_staying'), fn ($q) => $q->whereDate('check_out_date', today()))
            ->orderBy('check_out_date')
            ->paginate($request->integer('per_page', 15));

        return $this->successResponse([
            'items' => BookingResource::collection($bookings->items()),
            'meta' => [
                'current_page' => $bookings->currentPage(),
                'last_page' => $bookings->lastPage(),
                'per_page' => $bookings->perPage(),
                'total' => $bookings->total(),
            ],
        ], 'Daftar tamu akan check-out / sedang menginap.');
    }

    public function summary(Booking $booking): JsonResponse
    {
        return $this->successResponse($this->checkOutService->getSummary($booking), 'Rincian tagihan check-out.');
    }

    public function store(ProcessCheckOutRequest $request, Booking $booking): JsonResponse
    {
        $checkOut = $this->checkOutService->processCheckOut($booking, $request->validated(), $request->user());

        return $this->successResponse(new CheckOutResource($checkOut), 'Check-out berhasil diproses.', 201);
    }
}
