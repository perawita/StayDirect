<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\RoomType\StoreRoomTypeRequest;
use App\Http\Requests\RoomType\UpdateRoomTypeRequest;
use App\Http\Resources\RoomTypeResource;
use App\Models\RoomType;
use App\Services\ActivityLogService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class RoomTypeController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly ActivityLogService $activityLog)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $roomTypes = RoomType::query()
            ->withCount('rooms')
            ->when($request->filled('search'), fn ($q) => $q->where('name', 'like', '%'.$request->string('search').'%'))
            ->when($request->has('is_active'), fn ($q) => $q->where('is_active', $request->boolean('is_active')))
            ->orderBy($request->string('sort_by', 'name')->toString(), $request->string('sort_dir', 'asc')->toString() === 'desc' ? 'desc' : 'asc')
            ->paginate($request->integer('per_page', 15));

        return $this->successResponse([
            'items' => RoomTypeResource::collection($roomTypes->items()),
            'meta' => [
                'current_page' => $roomTypes->currentPage(),
                'last_page' => $roomTypes->lastPage(),
                'per_page' => $roomTypes->perPage(),
                'total' => $roomTypes->total(),
            ],
        ], 'Daftar tipe kamar.');
    }

    public function store(StoreRoomTypeRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['slug'] = $data['slug'] ?? Str::slug($data['name']);

        $roomType = RoomType::create($data);
        $this->activityLog->log($request->user(), 'room_type.created', "Membuat tipe kamar {$roomType->name}", $roomType);

        return $this->successResponse(new RoomTypeResource($roomType), 'Tipe kamar berhasil dibuat.', 201);
    }

    public function show(RoomType $roomType): JsonResponse
    {
        $roomType->loadCount('rooms');

        return $this->successResponse(new RoomTypeResource($roomType), 'Detail tipe kamar.');
    }

    public function update(UpdateRoomTypeRequest $request, RoomType $roomType): JsonResponse
    {
        $data = $request->validated();
        if (isset($data['name']) && ! isset($data['slug'])) {
            $data['slug'] = Str::slug($data['name']);
        }

        $roomType->update($data);
        $this->activityLog->log($request->user(), 'room_type.updated', "Memperbarui tipe kamar {$roomType->name}", $roomType);

        return $this->successResponse(new RoomTypeResource($roomType->fresh()), 'Tipe kamar berhasil diperbarui.');
    }

    public function destroy(Request $request, RoomType $roomType): JsonResponse
    {
        if ($roomType->rooms()->exists()) {
            return $this->errorResponse('Tipe kamar masih digunakan oleh data kamar.', 409);
        }

        $roomType->delete();
        $this->activityLog->log($request->user(), 'room_type.deleted', "Menghapus tipe kamar {$roomType->name}", $roomType);

        return $this->successResponse(null, 'Tipe kamar berhasil dihapus.');
    }
}
