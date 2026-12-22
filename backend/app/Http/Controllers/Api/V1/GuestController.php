<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Guest\StoreGuestRequest;
use App\Http\Requests\Guest\UpdateGuestRequest;
use App\Http\Resources\GuestResource;
use App\Models\Guest;
use App\Services\ActivityLogService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GuestController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly ActivityLogService $activityLog)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $guests = Guest::query()
            ->when($request->filled('search'), function ($q) use ($request) {
                $search = $request->string('search')->toString();
                $q->where(function ($sub) use ($search) {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('identity_number', 'like', "%{$search}%");
                });
            })
            ->orderBy($request->string('sort_by', 'created_at')->toString(), $request->string('sort_dir', 'desc')->toString() === 'asc' ? 'asc' : 'desc')
            ->paginate($request->integer('per_page', 15));

        return $this->successResponse([
            'items' => GuestResource::collection($guests->items()),
            'meta' => [
                'current_page' => $guests->currentPage(),
                'last_page' => $guests->lastPage(),
                'per_page' => $guests->perPage(),
                'total' => $guests->total(),
            ],
        ], 'Daftar tamu.');
    }

    public function store(StoreGuestRequest $request): JsonResponse
    {
        $guest = Guest::create($request->validated());
        $this->activityLog->log($request->user(), 'guest.created', "Menambah data tamu {$guest->name}", $guest);

        return $this->successResponse(new GuestResource($guest), 'Data tamu berhasil ditambahkan.', 201);
    }

    public function show(Guest $guest): JsonResponse
    {
        return $this->successResponse(new GuestResource($guest), 'Detail tamu.');
    }

    public function update(UpdateGuestRequest $request, Guest $guest): JsonResponse
    {
        $guest->update($request->validated());
        $this->activityLog->log($request->user(), 'guest.updated', "Memperbarui data tamu {$guest->name}", $guest);

        return $this->successResponse(new GuestResource($guest->fresh()), 'Data tamu berhasil diperbarui.');
    }

    public function bookings(Request $request, Guest $guest): JsonResponse
    {
        $bookings = $guest->bookings()
            ->with(['room.roomType'])
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return $this->successResponse([
            'guest' => new GuestResource($guest),
            'bookings' => $bookings->items(),
            'meta' => [
                'current_page' => $bookings->currentPage(),
                'last_page' => $bookings->lastPage(),
                'per_page' => $bookings->perPage(),
                'total' => $bookings->total(),
            ],
        ], 'Riwayat booking tamu.');
    }

    public function transactions(Request $request, Guest $guest): JsonResponse
    {
        $payments = $guest->payments()
            ->with('booking:id,booking_code,check_in_date,check_out_date')
            ->latest('payments.payment_date')
            ->paginate($request->integer('per_page', 15));

        return $this->successResponse([
            'guest' => new GuestResource($guest),
            'transactions' => $payments->items(),
            'meta' => [
                'current_page' => $payments->currentPage(),
                'last_page' => $payments->lastPage(),
                'per_page' => $payments->perPage(),
                'total' => $payments->total(),
            ],
        ], 'Riwayat transaksi tamu.');
    }
}
