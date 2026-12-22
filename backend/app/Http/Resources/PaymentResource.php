<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaymentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'booking_id' => $this->booking_id,
            'booking' => new BookingResource($this->whenLoaded('booking')),
            'transaction_code' => $this->transaction_code,
            'payment_type' => $this->payment_type?->value ?? $this->payment_type,
            'payment_method' => $this->payment_method?->value ?? $this->payment_method,
            'amount' => (float) $this->amount,
            'payment_status' => $this->payment_status?->value ?? $this->payment_status,
            'payment_date' => $this->payment_date?->toISOString(),
            'reference_number' => $this->reference_number,
            'received_by' => $this->received_by,
            'receiver' => new UserResource($this->whenLoaded('receiver')),
            'notes' => $this->notes,
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
