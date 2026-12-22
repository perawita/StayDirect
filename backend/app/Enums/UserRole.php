<?php

namespace App\Enums;

enum UserRole: string
{
    case SUPER_ADMIN = 'super_admin';
    case ADMIN_HOTEL = 'admin_hotel';
    case RECEPTIONIST = 'receptionist';
    case CASHIER = 'cashier';
    case HOUSEKEEPING = 'housekeeping';

    public function label(): string
    {
        return match ($this) {
            self::SUPER_ADMIN => 'Super Admin',
            self::ADMIN_HOTEL => 'Admin Hotel',
            self::RECEPTIONIST => 'Receptionist',
            self::CASHIER => 'Cashier',
            self::HOUSEKEEPING => 'Housekeeping',
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
