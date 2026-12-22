<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CheckInResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'booking_id' => $this->booking_id,
            'booking' => new BookingResource($this->whenLoaded('booking')),
            'room_id' => $this->room_id,
            'room' => new RoomResource($this->whenLoaded('room')),
            'guest_id' => $this->guest_id,
            'guest' => new GuestResource($this->whenLoaded('guest')),
            'actual_check_in_at' => $this->actual_check_in_at?->toISOString(),
            'identity_verified' => $this->identity_verified,
            'verified_identity_type' => $this->verified_identity_type?->value ?? $this->verified_identity_type,
            'verified_identity_number' => $this->verified_identity_number,
            'deposit_amount' => (float) $this->deposit_amount,
            'notes' => $this->notes,
            'checked_in_by' => $this->checked_in_by,
            'checked_in_by_user' => new UserResource($this->whenLoaded('checkedInBy')),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
