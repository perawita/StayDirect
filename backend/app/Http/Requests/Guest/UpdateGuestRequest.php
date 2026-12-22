<?php

namespace App\Http\Requests\Guest;

use App\Enums\IdentityType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateGuestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'email' => ['nullable', 'email', 'max:150'],
            'phone' => ['sometimes', 'required', 'string', 'max:30'],
            'identity_type' => ['nullable', Rule::in(IdentityType::values())],
            'identity_number' => ['nullable', 'string', 'max:60'],
            'address' => ['nullable', 'string'],
            'nationality' => ['nullable', 'string', 'max:80'],
            'notes' => ['nullable', 'string'],
        ];
    }
}
