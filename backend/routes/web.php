<?php

use App\Http\Controllers\Admin\AdminPageController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('/login', [AdminPageController::class, 'login'])->name('login');
    Route::get('/', fn () => redirect()->route('admin.dashboard'));
    Route::get('/dashboard', [AdminPageController::class, 'dashboard'])->name('dashboard');
    Route::get('/bookings', [AdminPageController::class, 'bookings'])->name('bookings.index');
    Route::get('/bookings/create', [AdminPageController::class, 'createBooking'])->name('bookings.create');
    Route::get('/bookings/{id}', [AdminPageController::class, 'bookingDetail'])->name('bookings.detail')->whereNumber('id');
    Route::get('/check-in', [AdminPageController::class, 'checkIn'])->name('check-in.index');
    Route::get('/check-out', [AdminPageController::class, 'checkOut'])->name('check-out.index');
    Route::get('/rooms', [AdminPageController::class, 'rooms'])->name('rooms.index');
    Route::get('/guests', [AdminPageController::class, 'guests'])->name('guests.index');
    Route::get('/payments', [AdminPageController::class, 'payments'])->name('payments.index');
    Route::get('/calendar-sync', [AdminPageController::class, 'calendarSync'])->name('calendar-sync.index');
    Route::get('/reports', [AdminPageController::class, 'reports'])->name('reports.index');
    Route::get('/settings', [AdminPageController::class, 'settings'])->name('settings.index');
});
