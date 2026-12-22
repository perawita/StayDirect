<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RoomResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'room_type_id' => $this->room_type_id,
            'room_type' => new RoomTypeResource($this->whenLoaded('roomType')),
            'room_number' => $this->room_number,
            'floor' => $this->floor,
            'capacity' => $this->capacity,
            'price_per_night' => (float) $this->price_per_night,
            'room_status' => $this->room_status?->value ?? $this->room_status,
            'description' => $this->description,
            'facilities' => $this->facilities ?? [],
            'photos' => $this->photos ?? [],
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
