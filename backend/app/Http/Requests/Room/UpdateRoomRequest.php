<?php

namespace App\Http\Requests\Room;

use App\Enums\RoomStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRoomRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $roomId = $this->route('room')?->id ?? $this->route('id');

        return [
            'room_type_id' => ['sometimes', 'required', 'exists:room_types,id'],
            'room_number' => ['sometimes', 'required', 'string', 'max:20', Rule::unique('rooms', 'room_number')->ignore($roomId)],
            'floor' => ['sometimes', 'required', 'integer', 'min:1', 'max:100'],
            'capacity' => ['sometimes', 'required', 'integer', 'min:1', 'max:20'],
            'price_per_night' => ['sometimes', 'required', 'numeric', 'min:0'],
            'room_status' => ['sometimes', Rule::in(RoomStatus::values())],
            'description' => ['nullable', 'string'],
            'facilities' => ['nullable', 'array'],
            'facilities.*' => ['string', 'max:100'],
            'photos' => ['nullable', 'array'],
            'photos.*' => ['string', 'max:500'],
        ];
    }
}
