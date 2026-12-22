<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InvoiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'invoice_number' => $this->invoice_number,
            'booking_id' => $this->booking_id,
            'booking' => new BookingResource($this->whenLoaded('booking')),
            'guest_id' => $this->guest_id,
            'guest' => new GuestResource($this->whenLoaded('guest')),
            'subtotal' => (float) $this->subtotal,
            'additional_charges' => (float) $this->additional_charges,
            'late_fee' => (float) $this->late_fee,
            'discount' => (float) $this->discount,
            'total_amount' => (float) $this->total_amount,
            'paid_amount' => (float) $this->paid_amount,
            'deposit_amount' => (float) $this->deposit_amount,
            'deposit_used' => (float) $this->deposit_used,
            'deposit_refunded' => (float) $this->deposit_refunded,
            'remaining_amount' => (float) $this->remaining_amount,
            'status' => $this->status?->value ?? $this->status,
            'issued_at' => $this->issued_at?->toISOString(),
            'issued_by' => $this->issued_by,
            'line_items' => $this->line_items ?? [],
            'notes' => $this->notes,
        ];
    }
}
