<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\CalendarBlock;
use App\Models\Guest;
use App\Models\Room;
use App\Services\CalendarSyncService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PublicBookingController extends Controller
{
    public function __construct(private CalendarSyncService $syncService) {}

    public function rooms(): JsonResponse
    {
        $rooms = Room::with('roomType')
            ->where('room_status', '!=', 'inactive')
            ->orderBy('room_number')
            ->get();

        $blocks = CalendarBlock::query()
            ->with('booking:id,booking_status,payment_status')
            ->where('end_date', '>=', now()->toDateString())
            ->get()
            ->map(function (CalendarBlock $block) {
                $status = 'ota';
                if ($block->booking) {
                    $bStatus = $block->booking->booking_status?->value ?? (string) $block->booking->booking_status;
                    $pStatus = $block->booking->payment_status?->value ?? (string) $block->booking->payment_status;

                    if ($bStatus === 'checked_in') {
                        $status = 'checked_in';
                    } elseif ($pStatus === 'paid') {
                        $status = 'paid';
                    } else {
                        $status = 'unpaid';
                    }
                }

                return [
                    'id' => $block->id,
                    'room_id' => $block->room_id,
                    'source' => $block->source,
                    'start_date' => $block->start_date->format('Y-m-d'),
                    'end_date' => $block->end_date->format('Y-m-d'),
                    'calendar_status' => $status,
                ];
            });

        return response()->json([
            'data' => [
                'rooms' => $rooms,
                'blocked_dates' => $blocks,
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'room_id' => 'nullable|exists:rooms,id',
            'check_in_date' => 'required|date',
            'check_out_date' => 'required|date|after:check_in_date',
            'total_guests' => 'required|integer|min:1|max:12',
            'full_name' => 'required|string|min:2|max:120',
            'email' => 'required|email|max:120',
            'whatsapp' => 'required|string|min:6|max:30',
            'notes' => 'nullable|string|max:500',
        ]);

        // Pilih room sesuai ID atau fallback ke kamar pertama yang tersedia
        $room = ! empty($validated['room_id'])
            ? Room::find($validated['room_id'])
            : Room::where('capacity', '>=', $validated['total_guests'])->first() ?? Room::first();

        if (! $room) {
            return response()->json(['message' => 'Belum ada unit kamar tersedia.'], 422);
        }

        if ($this->syncService->hasDateOverlap($room->id, $validated['check_in_date'], $validated['check_out_date'])) {
            return response()->json([
                'message' => 'Tanggal yang dipilih sudah terisi oleh reservasi web atau kalender OTA.',
            ], 409);
        }

        $nights = Carbon::parse($validated['check_in_date'])->diffInDays(Carbon::parse($validated['check_out_date']));
        $pricePerNight = (float) $room->price_per_night;
        $subtotal = $nights * $pricePerNight;

        $booking = DB::transaction(function () use ($validated, $room, $nights, $pricePerNight, $subtotal) {
            $guest = Guest::updateOrCreate(
                ['phone' => $validated['whatsapp']],
                [
                    'name' => $validated['full_name'],
                    'email' => $validated['email'],
                ]
            );

            $booking = Booking::create([
                'booking_code' => 'WEB-' . now()->format('ymd') . '-' . strtoupper(Str::random(4)),
                'guest_id' => $guest->id,
                'room_id' => $room->id,
                'check_in_date' => $validated['check_in_date'],
                'check_out_date' => $validated['check_out_date'],
                'total_nights' => $nights,
                'total_guests' => $validated['total_guests'],
                'price_per_night' => $pricePerNight,
                'subtotal' => $subtotal,
                'additional_fee' => 0,
                'discount' => 0,
                'total_amount' => $subtotal,
                'paid_amount' => 0,
                'remaining_amount' => $subtotal,
                'deposit_amount' => 0,
                'booking_status' => BookingStatus::PENDING,
                'payment_status' => PaymentStatus::UNPAID,
                'notes' => $validated['notes'] ?? null,
            ]);

            $this->syncService->syncWebBookingBlock($booking);

            return $booking;
        });

        return response()->json([
            'message' => 'Reservasi web berhasil dibuat dan kalender telah disinkronkan.',
            'data' => $booking->load(['guest', 'room']),
        ], 201);
    }
}
