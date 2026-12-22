<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OtaCalendarFeed extends Model
{
    protected $fillable = [
        'room_id',
        'platform',
        'name',
        'ical_url',
        'is_active',
        'last_synced_at',
        'last_status',
        'last_message',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'last_synced_at' => 'datetime',
        ];
    }

    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }

    public function blocks(): HasMany
    {
        return $this->hasMany(CalendarBlock::class);
    }

    public function logs(): HasMany
    {
        return $this->hasMany(OtaSyncLog::class);
    }
}
