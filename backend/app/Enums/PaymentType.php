<?php

namespace App\Enums;

enum PaymentType: string
{
    case BOOKING_PAYMENT = 'booking_payment';
    case DEPOSIT = 'deposit';
    case DEPOSIT_REFUND = 'deposit_refund';
    case REFUND = 'refund';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
