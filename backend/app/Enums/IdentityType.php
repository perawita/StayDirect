<?php

namespace App\Enums;

enum IdentityType: string
{
    case KTP = 'ktp';
    case PASSPORT = 'passport';
    case SIM = 'sim';
    case KITAS = 'kitas';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
