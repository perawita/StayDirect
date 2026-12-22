<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\RoomStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Room\RoomAvailabilityRequest;
use App\Http\Requests\Room\StoreRoomRequest;
use App\Http\Requests\Room\UpdateRoomRequest;
use App\Http\Requests\Room\UpdateRoomStatusRequest;
use App\Http\Resources\RoomResource;
use App\Models\Room;
use App\Services\ActivityLogService;
use App\Services\RoomAvailabilityService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RoomController extends Controller
{
    use ApiResponse;

    public function __construct(
        private readonly RoomAvailabilityService $availabilityService,
        private readonly ActivityLogService $activityLog
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $rooms = Room::query()
            ->with('roomType')
            ->when($request->filled('room_type_id'), fn ($q) => $q->where('room_type_id', $request->integer('room_type_id')))
            ->when($request->filled('room_status'), fn ($q) => $q->where('room_status', $request->string('room_status')->toString()))
            ->when($request->filled('floor'), fn ($q) => $q->where('floor', $request->integer('floor')))
            ->when($request->filled('search'), fn ($q) => $q->where('room_number', 'like', '%'.$request->string('search').'%'))
            ->orderBy($request->string('sort_by', 'room_number')->toString(), $request->string('sort_dir', 'asc')->toString() === 'desc' ? 'desc' : 'asc')
            ->paginate($request->integer('per_page', 15));

        return $this->successResponse([
            'items' => RoomResource::collection($rooms->items()),
            'meta' => [
                'current_page' => $rooms->currentPage(),
                'last_page' => $rooms->lastPage(),
                'per_page' => $rooms->perPage(),
                'total' => $rooms->total(),
            ],
        ], 'Daftar kamar.');
    }

    public function store(StoreRoomRequest $request): JsonResponse
    {
        $room = Room::create($request->validated());
        $room->load('roomType');

        $this->activityLog->log($request->user(), 'room.created', "Menambah kamar {$room->room_number}", $room);

        return $this->successResponse(new RoomResource($room), 'Kamar berhasil ditambahkan.', 201);
    }

    public function show(Room $room): JsonResponse
    {
        $room->load('roomType');

        return $this->successResponse(new RoomResource($room), 'Detail kamar.');
    }

    public function update(UpdateRoomRequest $request, Room $room): JsonResponse
    {
        $room->update($request->validated());
        $room->load('roomType');

        $this->activityLog->log($request->user(), 'room.updated', "Memperbarui kamar {$room->room_number}", $room);

        return $this->successResponse(new RoomResource($room), 'Kamar berhasil diperbarui.');
    }

    public function destroy(Request $request, Room $room): JsonResponse
    {
        if ($room->room_status === RoomStatus::OCCUPIED) {
            return $this->errorResponse('Kamar sedang ditempati dan tidak dapat dinonaktifkan.', 409);
        }

        $room->update(['room_status' => RoomStatus::INACTIVE]);
        $this->activityLog->log($request->user(), 'room.deactivated', "Menonaktifkan kamar {$room->room_number}", $room);

        return $this->successResponse(new RoomResource($room->fresh('roomType')), 'Kamar berhasil dinonaktifkan.');
    }

    public function updateStatus(UpdateRoomStatusRequest $request, Room $room): JsonResponse
    {
        $oldStatus = $room->room_status?->value ?? $room->room_status;
        $newStatus = $request->validated('room_status');

        $room->update(['room_status' => $newStatus]);

        $this->activityLog->log(
            $request->user(),
            'room.status_updated',
            "Mengubah status kamar {$room->room_number} dari {$oldStatus} menjadi {$newStatus}",
            $room,
            ['old_status' => $oldStatus, 'new_status' => $newStatus]
        );

        return $this->successResponse(new RoomResource($room->fresh('roomType')), 'Status kamar berhasil diperbarui.');
    }

    public function availability(RoomAvailabilityRequest $request): JsonResponse
    {
        $checkIn = $request->validated('check_in_date');
        $checkOut = $request->validated('check_out_date');
        $nights = $this->availabilityService->calculateNights($checkIn, $checkOut);

        $rooms = $this->availabilityService->getAvailableRooms(
            $checkIn,
            $checkOut,
            $request->validated('room_type_id'),
            $request->validated('guests')
        );

        $items = $rooms->map(function (Room $room) use ($nights) {
            return [
                'room' => new RoomResource($room),
                'total_nights' => $nights,
                'estimated_total' => (float) ($room->price_per_night * $nights),
            ];
        });

        return $this->successResponse([
            'check_in_date' => $checkIn,
            'check_out_date' => $checkOut,
            'total_nights' => $nights,
            'available_count' => $items->count(),
            'rooms' => $items,
        ], 'Daftar kamar tersedia.');
    }
}
