<?php

namespace App\Http\Requests\CheckOut;

use App\Enums\PaymentMethod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProcessCheckOutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'additional_charges' => ['nullable', 'array'],
            'additional_charges.*.description' => ['required_with:additional_charges', 'string', 'max:200'],
            'additional_charges.*.category' => ['nullable', 'string', 'max:50'],
            'additional_charges.*.quantity' => ['required_with:additional_charges', 'integer', 'min:1'],
            'additional_charges.*.unit_price' => ['required_with:additional_charges', 'numeric', 'min:0'],
            'late_checkout_fee' => ['nullable', 'numeric', 'min:0'],
            'use_deposit' => ['sometimes', 'boolean'],
            'payment_amount' => ['nullable', 'numeric', 'min:0'],
            'payment_method' => ['nullable', Rule::in(PaymentMethod::values())],
            'idempotency_key' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string'],
        ];
    }
}
