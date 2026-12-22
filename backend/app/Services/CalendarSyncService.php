<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\CalendarBlock;
use App\Models\OtaCalendarFeed;
use App\Models\OtaSyncLog;
use App\Models\Room;
use Carbon\Carbon;
use Illuminate\Support\Facades\Http;

class CalendarSyncService
{
    public function hasDateOverlap(int $roomId, string $startDate, string $endDate, ?int $excludeBookingId = null): bool
    {
        $bookingConflict = Booking::query()
            ->where('room_id', $roomId)
            ->where('booking_status', '!=', BookingStatus::CANCELLED->value)
            ->when($excludeBookingId, fn ($q) => $q->where('id', '!=', $excludeBookingId))
            ->where('check_in_date', '<', $endDate)
            ->where('check_out_date', '>', $startDate)
            ->exists();

        if ($bookingConflict) {
            return true;
        }

        return CalendarBlock::query()
            ->where('room_id', $roomId)
            ->when($excludeBookingId, fn ($q) => $q->where(function ($sub) use ($excludeBookingId) {
                $sub->whereNull('booking_id')->orWhere('booking_id', '!=', $excludeBookingId);
            }))
            ->where('start_date', '<', $endDate)
            ->where('end_date', '>', $startDate)
            ->exists();
    }

    public function syncWebBookingBlock(Booking $booking): CalendarBlock
    {
        return CalendarBlock::updateOrCreate(
            ['booking_id' => $booking->id],
            [
                'room_id' => $booking->room_id,
                'source' => 'web_booking',
                'external_uid' => 'booking-' . $booking->booking_code . '@staydirect',
                'summary' => 'Web Booking: ' . $booking->booking_code,
                'start_date' => $booking->check_in_date->format('Y-m-d'),
                'end_date' => $booking->check_out_date->format('Y-m-d'),
                'has_conflict' => false,
            ]
        );
    }

    public function exportRoomIcs(Room $room): string
    {
        $lines = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//StayDirect//Hotel Calendar Sync//ID',
            'CALSCALE:GREGORIAN',
            'METHOD:PUBLISH',
            'X-WR-CALNAME:StayDirect Room ' . $room->room_number,
        ];

        $bookings = Booking::query()
            ->where('room_id', $room->id)
            ->where('booking_status', '!=', BookingStatus::CANCELLED->value)
            ->get();

        foreach ($bookings as $b) {
            $lines[] = 'BEGIN:VEVENT';
            $lines[] = 'UID:staydirect-booking-' . $b->id . '@staydirect.local';
            $lines[] = 'DTSTAMP:' . gmdate('Ymd\THis\Z');
            $lines[] = 'DTSTART;VALUE=DATE:' . $b->check_in_date->format('Ymd');
            $lines[] = 'DTEND;VALUE=DATE:' . $b->check_out_date->format('Ymd');
            $lines[] = 'SUMMARY:Reserved (' . $b->booking_code . ')';
            $lines[] = 'STATUS:CONFIRMED';
            $lines[] = 'END:VEVENT';
        }

        $blocks = CalendarBlock::query()
            ->where('room_id', $room->id)
            ->whereNull('booking_id')
            ->get();

        foreach ($blocks as $block) {
            $lines[] = 'BEGIN:VEVENT';
            $lines[] = 'UID:' . ($block->external_uid ?: 'staydirect-block-' . $block->id . '@staydirect.local');
            $lines[] = 'DTSTAMP:' . gmdate('Ymd\THis\Z');
            $lines[] = 'DTSTART;VALUE=DATE:' . Carbon::parse($block->start_date)->format('Ymd');
            $lines[] = 'DTEND;VALUE=DATE:' . Carbon::parse($block->end_date)->format('Ymd');
            $lines[] = 'SUMMARY:' . str_replace(["\r", "\n"], ' ', $block->summary);
            $lines[] = 'STATUS:CONFIRMED';
            $lines[] = 'END:VEVENT';
        }

        $lines[] = 'END:VCALENDAR';

        return implode("\r\n", $lines) . "\r\n";
    }

    public function syncFeed(OtaCalendarFeed $feed, ?string $rawIcs = null): OtaSyncLog
    {
        try {
            if ($rawIcs === null) {
                $response = Http::timeout(10)->get($feed->ical_url);
                if (! $response->successful()) {
                    throw new \RuntimeException('HTTP ' . $response->status() . ' saat mengambil iCal.');
                }
                $rawIcs = $response->body();
            }

            $events = $this->parseIcsEvents($rawIcs);

            // Hapus blok lama milik feed ini sebelum impor ulang
            CalendarBlock::where('ota_calendar_feed_id', $feed->id)->delete();

            $conflicts = 0;
            foreach ($events as $ev) {
                $hasConflict = $this->hasDateOverlap($feed->room_id, $ev['start_date'], $ev['end_date']);
                if ($hasConflict) {
                    $conflicts++;
                }

                CalendarBlock::create([
                    'room_id' => $feed->room_id,
                    'ota_calendar_feed_id' => $feed->id,
                    'source' => $feed->platform,
                    'external_uid' => $ev['uid'],
                    'summary' => $ev['summary'],
                    'start_date' => $ev['start_date'],
                    'end_date' => $ev['end_date'],
                    'has_conflict' => $hasConflict,
                ]);
            }

            $status = $conflicts > 0 ? 'conflict' : 'synced';
            $logStatus = $conflicts > 0 ? 'conflict' : 'success';
            $message = $conflicts > 0
                ? count($events) . " event diimpor, ditemukan {$conflicts} tanggal bertabrakan."
                : count($events) . ' event berhasil disinkronkan tanpa konflik.';

            $feed->update([
                'last_synced_at' => now(),
                'last_status' => $status,
                'last_message' => $message,
            ]);

            return OtaSyncLog::create([
                'ota_calendar_feed_id' => $feed->id,
                'room_id' => $feed->room_id,
                'platform' => $feed->platform,
                'events_imported' => count($events),
                'conflicts_detected' => $conflicts,
                'status' => $logStatus,
                'message' => $message,
            ]);
        } catch (\Throwable $e) {
            $feed->update([
                'last_synced_at' => now(),
                'last_status' => 'error',
                'last_message' => $e->getMessage(),
            ]);

            return OtaSyncLog::create([
                'ota_calendar_feed_id' => $feed->id,
                'room_id' => $feed->room_id,
                'platform' => $feed->platform,
                'events_imported' => 0,
                'conflicts_detected' => 0,
                'status' => 'error',
                'message' => $e->getMessage(),
            ]);
        }
    }

    /**
     * Parse VEVENT blocks dari teks RFC-5545 .ics.
     *
     * @return array<int, array{uid: string, start_date: string, end_date: string, summary: string}>
     */
    public function parseIcsEvents(string $ics): array
    {
        $ics = str_replace(["\r\n ", "\n "], '', $ics);
        preg_match_all('/BEGIN:VEVENT(.*?)END:VEVENT/s', $ics, $matches);
        $events = [];

        foreach ($matches[1] ?? [] as $block) {
            preg_match('/UID:(.*)/', $block, $uidMatch);
            preg_match('/DTSTART[^:]*:(\d{8})/', $block, $startMatch);
            preg_match('/DTEND[^:]*:(\d{8})/', $block, $endMatch);
            preg_match('/SUMMARY:(.*)/', $block, $summaryMatch);

            if (empty($startMatch[1]) || empty($endMatch[1])) {
                continue;
            }

            $startDate = Carbon::createFromFormat('Ymd', $startMatch[1])->format('Y-m-d');
            $endDate = Carbon::createFromFormat('Ymd', $endMatch[1])->format('Y-m-d');

            if ($endDate <= $startDate) {
                continue;
            }

            $events[] = [
                'uid' => trim($uidMatch[1] ?? ('uid-' . md5($block))),
                'start_date' => $startDate,
                'end_date' => $endDate,
                'summary' => trim($summaryMatch[1] ?? 'OTA Reserved'),
            ];
        }

        return $events;
    }
}
