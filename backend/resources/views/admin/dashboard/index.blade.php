@extends('admin.layouts.app')

@section('title', 'Dashboard Admin')
@section('page-title', 'Dashboard Admin')
@section('breadcrumb')
    <li class="breadcrumb-item active">Dashboard</li>
@endsection

@section('content')
<!-- Statistik Cards -->
<div class="row g-3 mb-4" id="dashboardStats">
    <div class="col-6 col-md-3">
        <div class="card sd-card sd-stat-card h-100"><div class="card-body d-flex align-items-center justify-content-between">
            <div><div class="text-body-secondary small">Total Booking</div><h4 class="fw-bold mb-0" id="statTotalBooking">-</h4></div>
            <span class="sd-stat-icon bg-primary-subtle text-primary"><i class="bi bi-calendar2-check"></i></span>
        </div></div>
    </div>
    <div class="col-6 col-md-3">
        <div class="card sd-card sd-stat-card h-100"><div class="card-body d-flex align-items-center justify-content-between">
            <div><div class="text-body-secondary small">Booking Pending</div><h4 class="fw-bold mb-0 text-warning" id="statPendingBooking">-</h4></div>
            <span class="sd-stat-icon bg-warning-subtle text-warning"><i class="bi bi-hourglass-split"></i></span>
        </div></div>
    </div>
    <div class="col-6 col-md-3">
        <div class="card sd-card sd-stat-card h-100"><div class="card-body d-flex align-items-center justify-content-between">
            <div><div class="text-body-secondary small">Booking Confirmed</div><h4 class="fw-bold mb-0 text-info" id="statConfirmedBooking">-</h4></div>
            <span class="sd-stat-icon bg-info-subtle text-info"><i class="bi bi-patch-check"></i></span>
        </div></div>
    </div>
    <div class="col-6 col-md-3">
        <div class="card sd-card sd-stat-card h-100"><div class="card-body d-flex align-items-center justify-content-between">
            <div><div class="text-body-secondary small">Pendapatan Hari Ini</div><h5 class="fw-bold mb-0 text-success" id="statRevenueToday">-</h5></div>
            <span class="sd-stat-icon bg-success-subtle text-success"><i class="bi bi-cash-coin"></i></span>
        </div></div>
    </div>
    <div class="col-6 col-md-3">
        <div class="card sd-card sd-stat-card h-100"><div class="card-body d-flex align-items-center justify-content-between">
            <div><div class="text-body-secondary small">Kamar Tersedia</div><h4 class="fw-bold mb-0 text-success" id="statAvailableRooms">-</h4></div>
            <span class="sd-stat-icon bg-success-subtle text-success"><i class="bi bi-door-open"></i></span>
        </div></div>
    </div>
    <div class="col-6 col-md-3">
        <div class="card sd-card sd-stat-card h-100"><div class="card-body d-flex align-items-center justify-content-between">
            <div><div class="text-body-secondary small">Kamar Terisi</div><h4 class="fw-bold mb-0 text-primary" id="statOccupiedRooms">-</h4></div>
            <span class="sd-stat-icon bg-primary-subtle text-primary"><i class="bi bi-door-closed"></i></span>
        </div></div>
    </div>
    <div class="col-6 col-md-3">
        <div class="card sd-card sd-stat-card h-100"><div class="card-body d-flex align-items-center justify-content-between">
            <div><div class="text-body-secondary small">Check-in Hari Ini</div><h4 class="fw-bold mb-0" id="statCheckInsToday">-</h4></div>
            <span class="sd-stat-icon bg-info-subtle text-info"><i class="bi bi-box-arrow-in-right"></i></span>
        </div></div>
    </div>
    <div class="col-6 col-md-3">
        <div class="card sd-card sd-stat-card h-100"><div class="card-body d-flex align-items-center justify-content-between">
            <div><div class="text-body-secondary small">Check-out Hari Ini</div><h4 class="fw-bold mb-0" id="statCheckOutsToday">-</h4></div>
            <span class="sd-stat-icon bg-danger-subtle text-danger"><i class="bi bi-box-arrow-right"></i></span>
        </div></div>
    </div>
</div>

<!-- Charts -->
<div class="row g-3 mb-4">
    <div class="col-lg-6">
        <div class="card sd-card h-100">
            <div class="card-header bg-transparent border-0 pt-3 d-flex justify-content-between align-items-center">
                <h6 class="fw-bold mb-0"><i class="bi bi-graph-up-arrow text-success me-2"></i>Grafik Pendapatan (7 Hari)</h6>
            </div>
            <div class="card-body">
                <canvas id="revenueChart" height="140"></canvas>
            </div>
        </div>
    </div>
    <div class="col-lg-6">
        <div class="card sd-card h-100">
            <div class="card-header bg-transparent border-0 pt-3 d-flex justify-content-between align-items-center">
                <h6 class="fw-bold mb-0"><i class="bi bi-bar-chart text-primary me-2"></i>Grafik Okupansi Kamar (%)</h6>
            </div>
            <div class="card-body">
                <canvas id="occupancyChart" height="140"></canvas>
            </div>
        </div>
    </div>
</div>

<!-- Tables -->
<div class="row g-3 mb-4">
    <div class="col-lg-7">
        <div class="card sd-card h-100">
            <div class="card-header bg-transparent border-0 pt-3 d-flex justify-content-between align-items-center">
                <h6 class="fw-bold mb-0">Booking Terbaru</h6>
                <a href="{{ route('admin.bookings.index') }}" class="btn btn-sm btn-outline-primary rounded-pill">Lihat Semua</a>
            </div>
            <div class="table-responsive">
                <table class="table table-hover align-middle sd-table mb-0">
                    <thead><tr><th>Kode</th><th>Tamu</th><th>Kamar</th><th>Tanggal</th><th>Status</th></tr></thead>
                    <tbody id="recentBookingsBody"></tbody>
                </table>
            </div>
        </div>
    </div>

    <div class="col-lg-5">
        <div class="card sd-card h-100">
            <div class="card-header bg-transparent border-0 pt-3 d-flex justify-content-between align-items-center">
                <h6 class="fw-bold mb-0">Tamu Sedang Menginap</h6>
                <a href="{{ route('admin.check-out.index') }}" class="btn btn-sm btn-outline-primary rounded-pill">Check-out</a>
            </div>
            <div class="table-responsive">
                <table class="table table-hover align-middle sd-table mb-0">
                    <thead><tr><th>Tamu</th><th>Kamar</th><th>Check-out</th></tr></thead>
                    <tbody id="stayingGuestsBody"></tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<div class="row g-3">
    <div class="col-md-6">
        <div class="card sd-card h-100">
            <div class="card-header bg-transparent border-0 pt-3 d-flex justify-content-between align-items-center">
                <h6 class="fw-bold mb-0">Jadwal Check-in Hari Ini</h6>
                <a href="{{ route('admin.check-in.index') }}" class="btn btn-sm btn-light">Kelola</a>
            </div>
            <div class="table-responsive">
                <table class="table table-hover align-middle sd-table mb-0">
                    <thead><tr><th>Kode</th><th>Tamu</th><th>Kamar</th><th>Status</th></tr></thead>
                    <tbody id="checkInsTodayBody"></tbody>
                </table>
            </div>
        </div>
    </div>
    <div class="col-md-6">
        <div class="card sd-card h-100">
            <div class="card-header bg-transparent border-0 pt-3 d-flex justify-content-between align-items-center">
                <h6 class="fw-bold mb-0">Jadwal Check-out Hari Ini</h6>
                <a href="{{ route('admin.check-out.index') }}" class="btn btn-sm btn-light">Kelola</a>
            </div>
            <div class="table-responsive">
                <table class="table table-hover align-middle sd-table mb-0">
                    <thead><tr><th>Kode</th><th>Tamu</th><th>Kamar</th><th>Sisa Tagihan</th></tr></thead>
                    <tbody id="checkOutsTodayBody"></tbody>
                </table>
            </div>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
document.addEventListener('DOMContentLoaded', async () => {
    const rbBody = document.getElementById('recentBookingsBody');
    const sgBody = document.getElementById('stayingGuestsBody');
    const ciBody = document.getElementById('checkInsTodayBody');
    const coBody = document.getElementById('checkOutsTodayBody');

    rbBody.innerHTML = StayDirect.skeletonRows(5, 4);
    sgBody.innerHTML = StayDirect.skeletonRows(3, 4);
    ciBody.innerHTML = StayDirect.skeletonRows(4, 3);
    coBody.innerHTML = StayDirect.skeletonRows(4, 3);

    try {
        const [summary, revenue, occupancy, recent, checkIns, checkOuts, staying] = await Promise.all([
            StayDirect.api('/dashboard/summary'),
            StayDirect.api('/dashboard/revenue?days=7'),
            StayDirect.api('/dashboard/occupancy?days=7'),
            StayDirect.api('/dashboard/recent-bookings?limit=6'),
            StayDirect.api('/dashboard/check-ins-today'),
            StayDirect.api('/dashboard/check-outs-today'),
            StayDirect.api('/check-outs/today?all_staying=1&per_page=6'),
        ]);

        const s = summary.data;
        document.getElementById('statTotalBooking').textContent = s.bookings.total;
        document.getElementById('statPendingBooking').textContent = s.bookings.pending;
        document.getElementById('statConfirmedBooking').textContent = s.bookings.confirmed;
        document.getElementById('statRevenueToday').textContent = StayDirect.formatCurrency(s.revenue.today);
        document.getElementById('statAvailableRooms').textContent = s.rooms.available;
        document.getElementById('statOccupiedRooms').textContent = s.rooms.occupied;
        document.getElementById('statCheckInsToday').textContent = s.bookings.check_ins_today;
        document.getElementById('statCheckOutsToday').textContent = s.bookings.check_outs_today;

        new Chart(document.getElementById('revenueChart'), {
            type: 'line',
            data: {
                labels: revenue.data.series.map(i => i.date),
                datasets: [{ label: 'Pendapatan (IDR)', data: revenue.data.series.map(i => i.total), borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.12)', fill: true, tension: 0.35 }]
            },
            options: { responsive: true, plugins: { legend: { display: false } } }
        });

        new Chart(document.getElementById('occupancyChart'), {
            type: 'bar',
            data: {
                labels: occupancy.data.series.map(i => i.date),
                datasets: [{ label: 'Okupansi (%)', data: occupancy.data.series.map(i => i.occupancy_percentage), backgroundColor: '#4f46e5', borderRadius: 6 }]
            },
            options: { responsive: true, scales: { y: { beginAtZero: true, max: 100 } }, plugins: { legend: { display: false } } }
        });

        rbBody.innerHTML = recent.data.length
            ? recent.data.map(b => `<tr>
                <td><a href="/admin/bookings/${b.id}" class="fw-semibold text-decoration-none">${StayDirect.escapeHtml(b.booking_code)}</a></td>
                <td>${StayDirect.escapeHtml(b.guest?.name)}</td>
                <td>${StayDirect.escapeHtml(b.room?.room_number)}</td>
                <td class="small">${StayDirect.formatDate(b.check_in_date)} - ${StayDirect.formatDate(b.check_out_date)}</td>
                <td>${StayDirect.bookingStatusBadge(b.booking_status)}</td>
            </tr>`).join('')
            : StayDirect.emptyStateRow(5, 'Belum ada booking.');

        const stayingItems = staying.data.items || [];
        sgBody.innerHTML = stayingItems.length
            ? stayingItems.map(b => `<tr>
                <td class="fw-semibold">${StayDirect.escapeHtml(b.guest?.name)}</td>
                <td><span class="badge bg-primary-subtle text-primary">${StayDirect.escapeHtml(b.room?.room_number)}</span></td>
                <td class="small">${StayDirect.formatDate(b.check_out_date)}</td>
            </tr>`).join('')
            : StayDirect.emptyStateRow(3, 'Tidak ada tamu yang sedang menginap.');

        ciBody.innerHTML = checkIns.data.length
            ? checkIns.data.map(b => `<tr>
                <td>${StayDirect.escapeHtml(b.booking_code)}</td>
                <td>${StayDirect.escapeHtml(b.guest?.name)}</td>
                <td>${StayDirect.escapeHtml(b.room?.room_number)}</td>
                <td>${StayDirect.bookingStatusBadge(b.booking_status)}</td>
            </tr>`).join('')
            : StayDirect.emptyStateRow(4, 'Tidak ada jadwal check-in hari ini.');

        coBody.innerHTML = checkOuts.data.length
            ? checkOuts.data.map(b => `<tr>
                <td>${StayDirect.escapeHtml(b.booking_code)}</td>
                <td>${StayDirect.escapeHtml(b.guest?.name)}</td>
                <td>${StayDirect.escapeHtml(b.room?.room_number)}</td>
                <td class="fw-semibold">${StayDirect.formatCurrency(b.remaining_amount)}</td>
            </tr>`).join('')
            : StayDirect.emptyStateRow(4, 'Tidak ada jadwal check-out hari ini.');
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    }
});
</script>
@endpush
