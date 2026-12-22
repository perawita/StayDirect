<?php

namespace App\Http\Requests\Booking;

use Illuminate\Foundation\Http\FormRequest;

class UpdateBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'guest_id' => ['sometimes', 'required', 'exists:guests,id'],
            'room_id' => ['sometimes', 'required', 'exists:rooms,id'],
            'check_in_date' => ['sometimes', 'required', 'date', 'after_or_equal:today'],
            'check_out_date' => ['sometimes', 'required', 'date', 'after:check_in_date'],
            'total_guests' => ['sometimes', 'required', 'integer', 'min:1', 'max:20'],
            'additional_fee' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'discount' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string'],
        ];
    }
}
