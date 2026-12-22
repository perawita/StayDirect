<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\View\View;

class AdminPageController extends Controller
{
    public function login(): View
    {
        return view('admin.auth.login');
    }

    public function dashboard(): View
    {
        return view('admin.dashboard.index');
    }

    public function bookings(): View
    {
        return view('admin.bookings.index');
    }

    public function createBooking(): View
    {
        return view('admin.bookings.create');
    }

    public function bookingDetail(int $id): View
    {
        return view('admin.bookings.detail', ['bookingId' => $id]);
    }

    public function checkIn(): View
    {
        return view('admin.check-in.index');
    }

    public function checkOut(): View
    {
        return view('admin.check-out.index');
    }

    public function rooms(): View
    {
        return view('admin.rooms.index');
    }

    public function guests(): View
    {
        return view('admin.guests.index');
    }

    public function payments(): View
    {
        return view('admin.payments.index');
    }

    public function calendarSync(): View
    {
        return view('admin.calendar-sync.index');
    }

    public function reports(): View
    {
        return view('admin.reports.index');
    }

    public function settings(): View
    {
        return view('admin.settings.index');
    }
}
