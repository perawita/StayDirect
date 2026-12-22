<?php

use App\Enums\UserRole;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\BookingController;
use App\Http\Controllers\Api\V1\CalendarSyncController;
use App\Http\Controllers\Api\V1\CheckInController;
use App\Http\Controllers\Api\V1\CheckOutController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\GuestController;
use App\Http\Controllers\Api\V1\InvoiceController;
use App\Http\Controllers\Api\V1\PaymentController;
use App\Http\Controllers\Api\V1\PublicBookingController;
use App\Http\Controllers\Api\V1\ReportController;
use App\Http\Controllers\Api\V1\RoomController;
use App\Http\Controllers\Api\V1\RoomTypeController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public Auth, Web Direct Booking & iCal Export
    Route::post('login', [AuthController::class, 'login']);
    Route::get('public/rooms', [PublicBookingController::class, 'rooms']);
    Route::post('public/bookings', [PublicBookingController::class, 'store']);
    Route::get('ical/rooms/{room}.ics', [CalendarSyncController::class, 'exportRoomIcs']);

    Route::middleware('auth:sanctum')->group(function () {
        // Authenticated Profile
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
        Route::put('profile', [AuthController::class, 'updateProfile']);

        // Room Availability (All authenticated staff)
        Route::get('rooms/availability', [RoomController::class, 'availability']);

        // Room Types
        Route::get('room-types', [RoomTypeController::class, 'index']);
        Route::get('room-types/{room_type}', [RoomTypeController::class, 'show']);
        Route::middleware('role:'.UserRole::ADMIN_HOTEL->value)->group(function () {
            Route::post('room-types', [RoomTypeController::class, 'store']);
            Route::put('room-types/{room_type}', [RoomTypeController::class, 'update']);
            Route::delete('room-types/{room_type}', [RoomTypeController::class, 'destroy']);
        });

        // Rooms
        Route::get('rooms', [RoomController::class, 'index']);
        Route::get('rooms/{room}', [RoomController::class, 'show']);
        Route::middleware('role:'.UserRole::ADMIN_HOTEL->value)->group(function () {
            Route::post('rooms', [RoomController::class, 'store']);
            Route::put('rooms/{room}', [RoomController::class, 'update']);
            Route::delete('rooms/{room}', [RoomController::class, 'destroy']);
        });
        Route::patch('rooms/{room}/status', [RoomController::class, 'updateStatus'])
            ->middleware('role:'.UserRole::ADMIN_HOTEL->value.','.UserRole::RECEPTIONIST->value.','.UserRole::HOUSEKEEPING->value);

        // Guests
        Route::middleware('role:'.UserRole::ADMIN_HOTEL->value.','.UserRole::RECEPTIONIST->value.','.UserRole::CASHIER->value)->group(function () {
            Route::get('guests', [GuestController::class, 'index']);
            Route::get('guests/{guest}', [GuestController::class, 'show']);
            Route::get('guests/{guest}/bookings', [GuestController::class, 'bookings']);
            Route::get('guests/{guest}/transactions', [GuestController::class, 'transactions']);
        });
        Route::middleware('role:'.UserRole::ADMIN_HOTEL->value.','.UserRole::RECEPTIONIST->value)->group(function () {
            Route::post('guests', [GuestController::class, 'store']);
            Route::put('guests/{guest}', [GuestController::class, 'update']);

            // Bookings
            Route::post('bookings', [BookingController::class, 'store']);
            Route::put('bookings/{booking}', [BookingController::class, 'update']);
            Route::match(['post', 'patch'], 'bookings/{booking}/confirm', [BookingController::class, 'confirm']);
            Route::match(['post', 'patch'], 'bookings/{booking}/cancel', [BookingController::class, 'cancel']);

            // Check-ins
            Route::get('check-ins', [CheckInController::class, 'index']);
            Route::get('check-ins/today', [CheckInController::class, 'today']);
            Route::post('bookings/{booking}/check-in', [CheckInController::class, 'store']);

            // Check-outs
            Route::get('check-outs', [CheckOutController::class, 'index']);
            Route::get('check-outs/today', [CheckOutController::class, 'today']);
            Route::get('bookings/{booking}/checkout-summary', [CheckOutController::class, 'summary']);
            Route::post('bookings/{booking}/check-out', [CheckOutController::class, 'store']);
        });

        Route::middleware('role:'.UserRole::ADMIN_HOTEL->value.','.UserRole::RECEPTIONIST->value.','.UserRole::CASHIER->value)->group(function () {
            Route::get('bookings', [BookingController::class, 'index']);
            Route::get('bookings/{booking}', [BookingController::class, 'show']);

            // Payments (read)
            Route::get('payments', [PaymentController::class, 'index']);
            Route::get('payments/{payment}', [PaymentController::class, 'show']);
            Route::get('bookings/{booking}/payments', [PaymentController::class, 'byBooking']);
        });

        // Payments (write & refund: Admin Hotel & Cashier)
        Route::middleware('role:'.UserRole::ADMIN_HOTEL->value.','.UserRole::CASHIER->value)->group(function () {
            Route::post('payments', [PaymentController::class, 'store']);
            Route::post('payments/{payment}/refund', [PaymentController::class, 'refund']);
        });

        // Invoices
        Route::middleware('role:'.UserRole::ADMIN_HOTEL->value.','.UserRole::RECEPTIONIST->value.','.UserRole::CASHIER->value)->group(function () {
            Route::get('invoices', [InvoiceController::class, 'index']);
            Route::get('invoices/{invoice}', [InvoiceController::class, 'show']);
            Route::get('invoices/{invoice}/download', [InvoiceController::class, 'download']);
        });

        // Dashboard
        Route::prefix('dashboard')->middleware('role:'.UserRole::ADMIN_HOTEL->value.','.UserRole::RECEPTIONIST->value.','.UserRole::CASHIER->value)->group(function () {
            Route::get('summary', [DashboardController::class, 'summary']);
            Route::get('revenue', [DashboardController::class, 'revenue']);
            Route::get('occupancy', [DashboardController::class, 'occupancy']);
            Route::get('recent-bookings', [DashboardController::class, 'recentBookings']);
            Route::get('check-ins-today', [DashboardController::class, 'checkInsToday']);
            Route::get('check-outs-today', [DashboardController::class, 'checkOutsToday']);
        });

        // Reports
        Route::prefix('reports')->middleware('role:'.UserRole::ADMIN_HOTEL->value.','.UserRole::CASHIER->value)->group(function () {
            Route::get('bookings', [ReportController::class, 'bookings']);
            Route::get('revenue', [ReportController::class, 'revenue']);
            Route::get('occupancy', [ReportController::class, 'occupancy']);
            Route::get('payments', [ReportController::class, 'payments']);
            Route::get('check-ins', [ReportController::class, 'checkIns']);
            Route::get('check-outs', [ReportController::class, 'checkOuts']);
        });

        // OTA Calendar Sync & Web Calendar Blocks
        Route::prefix('calendar-sync')->middleware('role:'.UserRole::ADMIN_HOTEL->value.','.UserRole::RECEPTIONIST->value)->group(function () {
            Route::get('overview', [CalendarSyncController::class, 'overview']);
            Route::post('feeds', [CalendarSyncController::class, 'storeFeed']);
            Route::put('feeds/{feed}', [CalendarSyncController::class, 'updateFeed']);
            Route::delete('feeds/{feed}', [CalendarSyncController::class, 'destroyFeed']);
            Route::post('feeds/{feed}/sync', [CalendarSyncController::class, 'syncFeed']);
            Route::post('sync-all', [CalendarSyncController::class, 'syncAll']);
            Route::post('blocks', [CalendarSyncController::class, 'storeBlock']);
            Route::delete('blocks/{block}', [CalendarSyncController::class, 'destroyBlock']);
        });
    });
});
