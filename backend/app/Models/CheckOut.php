<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CheckOut extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_id',
        'room_id',
        'guest_id',
        'actual_check_out_at',
        'room_charges',
        'additional_charges_total',
        'late_checkout_fee',
        'discount_amount',
        'final_total',
        'deposit_used',
        'deposit_refunded',
        'deposit_refunded_at',
        'amount_paid_at_checkout',
        'remaining_balance',
        'idempotency_key',
        'notes',
        'checked_out_by',
    ];

    protected function casts(): array
    {
        return [
            'actual_check_out_at' => 'datetime',
            'deposit_refunded_at' => 'datetime',
            'room_charges' => 'decimal:2',
            'additional_charges_total' => 'decimal:2',
            'late_checkout_fee' => 'decimal:2',
            'discount_amount' => 'decimal:2',
            'final_total' => 'decimal:2',
            'deposit_used' => 'decimal:2',
            'deposit_refunded' => 'decimal:2',
            'amount_paid_at_checkout' => 'decimal:2',
            'remaining_balance' => 'decimal:2',
        ];
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }

    public function guest(): BelongsTo
    {
        return $this->belongsTo(Guest::class);
    }

    public function checkedOutBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'checked_out_by');
    }
}
