<?php

namespace App\Http\Requests\CheckIn;

use App\Enums\IdentityType;
use App\Enums\PaymentMethod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProcessCheckInRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'identity_verified' => ['required', 'boolean', 'accepted'],
            'verified_identity_type' => ['nullable', Rule::in(IdentityType::values())],
            'verified_identity_number' => ['nullable', 'string', 'max:60'],
            'deposit_amount' => ['nullable', 'numeric', 'min:0'],
            'deposit_payment_method' => ['nullable', Rule::in(PaymentMethod::values())],
            'allow_early_check_in' => ['sometimes', 'boolean'],
            'notes' => ['nullable', 'string'],
        ];
    }
}
