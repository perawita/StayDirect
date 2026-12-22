<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CalendarBlock extends Model
{
    protected $fillable = [
        'room_id',
        'ota_calendar_feed_id',
        'booking_id',
        'source',
        'external_uid',
        'summary',
        'start_date',
        'end_date',
        'has_conflict',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date:Y-m-d',
            'end_date' => 'date:Y-m-d',
            'has_conflict' => 'boolean',
        ];
    }

    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }

    public function feed(): BelongsTo
    {
        return $this->belongsTo(OtaCalendarFeed::class, 'ota_calendar_feed_id');
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
