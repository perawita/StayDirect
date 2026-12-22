<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BookingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'booking_code' => $this->booking_code,
            'guest_id' => $this->guest_id,
            'guest' => new GuestResource($this->whenLoaded('guest')),
            'room_id' => $this->room_id,
            'room' => new RoomResource($this->whenLoaded('room')),
            'check_in_date' => $this->check_in_date?->toDateString(),
            'check_out_date' => $this->check_out_date?->toDateString(),
            'total_nights' => $this->total_nights,
            'total_guests' => $this->total_guests,
            'price_per_night' => (float) $this->price_per_night,
            'subtotal' => (float) $this->subtotal,
            'additional_fee' => (float) $this->additional_fee,
            'discount' => (float) $this->discount,
            'total_amount' => (float) $this->total_amount,
            'paid_amount' => (float) $this->paid_amount,
            'remaining_amount' => (float) $this->remaining_amount,
            'deposit_amount' => (float) $this->deposit_amount,
            'booking_status' => $this->booking_status?->value ?? $this->booking_status,
            'payment_status' => $this->payment_status?->value ?? $this->payment_status,
            'hold_expires_at' => $this->hold_expires_at?->toISOString(),
            'notes' => $this->notes,
            'cancelled_reason' => $this->cancelled_reason,
            'cancelled_at' => $this->cancelled_at?->toISOString(),
            'created_by' => $this->created_by,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
