<?php

namespace App\Enums;

enum PaymentMethod: string
{
    case CASH = 'cash';
    case BANK_TRANSFER = 'bank_transfer';
    case DEBIT_CARD = 'debit_card';
    case CREDIT_CARD = 'credit_card';
    case E_WALLET = 'e_wallet';
    case QRIS = 'qris';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
