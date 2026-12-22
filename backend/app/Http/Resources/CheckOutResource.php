<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CheckOutResource extends JsonResource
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
            'actual_check_out_at' => $this->actual_check_out_at?->toISOString(),
            'room_charges' => (float) $this->room_charges,
            'additional_charges_total' => (float) $this->additional_charges_total,
            'late_checkout_fee' => (float) $this->late_checkout_fee,
            'discount_amount' => (float) $this->discount_amount,
            'final_total' => (float) $this->final_total,
            'deposit_used' => (float) $this->deposit_used,
            'deposit_refunded' => (float) $this->deposit_refunded,
            'deposit_refunded_at' => $this->deposit_refunded_at?->toISOString(),
            'amount_paid_at_checkout' => (float) $this->amount_paid_at_checkout,
            'remaining_balance' => (float) $this->remaining_balance,
            'notes' => $this->notes,
            'checked_out_by' => $this->checked_out_by,
            'checked_out_by_user' => new UserResource($this->whenLoaded('checkedOutBy')),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
