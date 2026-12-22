<?php

namespace App\Http\Resources;

use App\Enums\UserRole;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class GuestResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $user = $request->user();
        $canViewIdentity = $user && $user->hasRole(
            UserRole::SUPER_ADMIN,
            UserRole::ADMIN_HOTEL,
            UserRole::RECEPTIONIST
        );

        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'identity_type' => $canViewIdentity ? ($this->identity_type?->value ?? $this->identity_type) : null,
            'identity_number' => $canViewIdentity ? $this->identity_number : $this->maskIdentity($this->identity_number),
            'address' => $this->address,
            'nationality' => $this->nationality,
            'notes' => $this->notes,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }

    private function maskIdentity(?string $number): ?string
    {
        if (! $number) {
            return null;
        }

        $len = strlen($number);
        if ($len <= 4) {
            return str_repeat('*', $len);
        }

        return str_repeat('*', $len - 4).substr($number, -4);
    }
}
