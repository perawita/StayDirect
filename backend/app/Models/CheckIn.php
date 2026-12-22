<?php

namespace App\Models;

use App\Enums\IdentityType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CheckIn extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_id',
        'room_id',
        'guest_id',
        'actual_check_in_at',
        'identity_verified',
        'verified_identity_type',
        'verified_identity_number',
        'deposit_amount',
        'notes',
        'checked_in_by',
    ];

    protected function casts(): array
    {
        return [
            'actual_check_in_at' => 'datetime',
            'identity_verified' => 'boolean',
            'verified_identity_type' => IdentityType::class,
            'deposit_amount' => 'decimal:2',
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

    public function checkedInBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'checked_in_by');
    }
}
