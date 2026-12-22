<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OtaSyncLog extends Model
{
    protected $fillable = [
        'ota_calendar_feed_id',
        'room_id',
        'platform',
        'events_imported',
        'conflicts_detected',
        'status',
        'message',
    ];

    protected function casts(): array
    {
        return [
            'events_imported' => 'integer',
            'conflicts_detected' => 'integer',
        ];
    }

    public function feed(): BelongsTo
    {
        return $this->belongsTo(OtaCalendarFeed::class, 'ota_calendar_feed_id');
    }

    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }
}
