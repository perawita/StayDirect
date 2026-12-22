<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\CalendarBlock;
use App\Models\OtaCalendarFeed;
use App\Models\OtaSyncLog;
use App\Models\Room;
use App\Services\CalendarSyncService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class CalendarSyncController extends Controller
{
    public function __construct(private CalendarSyncService $syncService) {}

    public function overview(Request $request): JsonResponse
    {
        $rooms = Room::with('roomType')->orderBy('room_number')->get();
        $feeds = OtaCalendarFeed::with('room.roomType')->latest()->get();
        $blocks = CalendarBlock::with(['room.roomType', 'booking'])
            ->orderBy('start_date')
            ->limit(50)
            ->get();
        $logs = OtaSyncLog::with('room')->latest()->limit(25)->get();

        $baseUrl = rtrim($request->getSchemeAndHttpHost(), '/');
        $exportUrls = $rooms->map(fn (Room $r) => [
            'room_id' => $r->id,
            'room_number' => $r->room_number,
            'room_type' => $r->roomType?->name ?? 'Unit',
            'export_url' => "{$baseUrl}/api/v1/ical/rooms/{$r->id}.ics",
        ]);

        return response()->json([
            'data' => [
                'feeds' => $feeds,
                'blocks' => $blocks,
                'logs' => $logs,
                'export_urls' => $exportUrls,
                'rooms' => $rooms,
            ],
        ]);
    }

    public function storeFeed(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'room_id' => 'required|exists:rooms,id',
            'platform' => 'required|in:airbnb,booking_com,other_ical',
            'name' => 'required|string|max:120',
            'ical_url' => 'required|url|max:1000',
            'is_active' => 'sometimes|boolean',
        ]);

        $feed = OtaCalendarFeed::create($validated);

        return response()->json(['data' => $feed->load('room')], 201);
    }

    public function updateFeed(Request $request, OtaCalendarFeed $feed): JsonResponse
    {
        $validated = $request->validate([
            'room_id' => 'sometimes|exists:rooms,id',
            'platform' => 'sometimes|in:airbnb,booking_com,other_ical',
            'name' => 'sometimes|string|max:120',
            'ical_url' => 'sometimes|url|max:1000',
            'is_active' => 'sometimes|boolean',
        ]);

        $feed->update($validated);

        return response()->json(['data' => $feed->load('room')]);
    }

    public function destroyFeed(OtaCalendarFeed $feed): JsonResponse
    {
        $feed->delete();

        return response()->json(['message' => 'Feed OTA berhasil dihapus.']);
    }

    public function syncFeed(Request $request, OtaCalendarFeed $feed): JsonResponse
    {
        $icsPayload = $request->input('ics_payload');
        $log = $this->syncService->syncFeed($feed, is_string($icsPayload) && trim($icsPayload) !== '' ? $icsPayload : null);

        return response()->json([
            'data' => [
                'feed' => $feed->fresh('room'),
                'log' => $log,
            ],
        ]);
    }

    public function syncAll(): JsonResponse
    {
        $feeds = OtaCalendarFeed::where('is_active', true)->get();
        $logs = [];
        foreach ($feeds as $feed) {
            $logs[] = $this->syncService->syncFeed($feed);
        }

        return response()->json([
            'message' => count($logs) . ' kalender OTA telah diproses.',
            'data' => $logs,
        ]);
    }

    public function storeBlock(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'room_id' => 'required|exists:rooms,id',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'summary' => 'required|string|max:191',
            'source' => 'sometimes|in:manual,airbnb,booking_com',
        ]);

        $hasConflict = $this->syncService->hasDateOverlap(
            (int) $validated['room_id'],
            $validated['start_date'],
            $validated['end_date']
        );

        $block = CalendarBlock::create([
            'room_id' => $validated['room_id'],
            'source' => $validated['source'] ?? 'manual',
            'summary' => $validated['summary'],
            'start_date' => $validated['start_date'],
            'end_date' => $validated['end_date'],
            'has_conflict' => $hasConflict,
        ]);

        return response()->json(['data' => $block->load('room')], 201);
    }

    public function destroyBlock(CalendarBlock $block): JsonResponse
    {
        $block->delete();

        return response()->json(['message' => 'Blokir tanggal berhasil dihapus.']);
    }

    public function exportRoomIcs(Room $room): Response
    {
        $ics = $this->syncService->exportRoomIcs($room);

        return response($ics, 200, [
            'Content-Type' => 'text/calendar; charset=utf-8',
            'Content-Disposition' => 'inline; filename="staydirect-room-' . $room->room_number . '.ics"',
        ]);
    }
}
