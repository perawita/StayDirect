<?php

namespace App\Enums;

enum InvoiceStatus: string
{
    case DRAFT = 'draft';
    case ISSUED = 'issued';
    case PAID = 'paid';
    case VOID = 'void';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
