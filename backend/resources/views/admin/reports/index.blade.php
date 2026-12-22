@extends('admin.layouts.app')

@section('title', 'Laporan')
@section('page-title', 'Laporan Operasional & Keuangan')
@section('breadcrumb')
    <li class="breadcrumb-item active">Laporan</li>
@endsection

@section('content')
<div class="card sd-card mb-4">
    <div class="card-body d-flex flex-wrap align-items-center gap-2">
        <label class="small fw-semibold me-2">Periode:</label>
        <select id="reportPeriod" class="form-select form-select-sm" style="width:auto;">
            <option value="today">Hari Ini</option>
            <option value="week">Minggu Ini</option>
            <option value="month" selected>Bulan Ini</option>
            <option value="year">Tahun Ini</option>
        </select>
        <button id="loadReportBtn" class="btn btn-sm btn-primary">Muat Laporan</button>
    </div>
</div>

<div class="row g-3 mb-4">
    <div class="col-md-4"><div class="card sd-card p-3"><small class="text-body-secondary">Pendapatan Bersih</small><h4 class="fw-bold text-success mb-0" id="repNetRev">-</h4></div></div>
    <div class="col-md-4"><div class="card sd-card p-3"><small class="text-body-secondary">Okupansi Periode</small><h4 class="fw-bold text-primary mb-0" id="repOcc">-</h4></div></div>
    <div class="col-md-4"><div class="card sd-card p-3"><small class="text-body-secondary">Total Booking</small><h4 class="fw-bold mb-0" id="repBookings">-</h4></div></div>
</div>

<div class="card sd-card">
    <div class="card-header bg-transparent border-0 pt-3"><h6 class="fw-bold mb-0">Rincian Booking Periode Terpilih</h6></div>
    <div class="table-responsive">
        <table class="table table-hover align-middle sd-table mb-0">
            <thead><tr><th>Kode Booking</th><th>Tamu</th><th>Kamar</th><th>Total</th><th>Status</th></tr></thead>
            <tbody id="repBookingsBody"></tbody>
        </table>
    </div>
</div>
@endsection

@push('scripts')
<script>
async function loadReports() {
    const period = document.getElementById('reportPeriod').value;
    const tbody = document.getElementById('repBookingsBody');
    tbody.innerHTML = StayDirect.skeletonRows(5, 4);

    try {
        const [rev, occ, bkg] = await Promise.all([
            StayDirect.api(`/reports/revenue?period=${period}`),
            StayDirect.api(`/reports/occupancy?period=${period}`),
            StayDirect.api(`/reports/bookings?period=${period}`),
        ]);

        document.getElementById('repNetRev').textContent = StayDirect.formatCurrency(rev.data.net_revenue);
        document.getElementById('repOcc').textContent = `${occ.data.occupancy_percentage}%`;
        document.getElementById('repBookings').textContent = bkg.data.summary.total_bookings;

        const items = bkg.data.items || [];
        tbody.innerHTML = items.length ? items.map(b => `<tr>
            <td class="fw-semibold">${StayDirect.escapeHtml(b.booking_code)}</td>
            <td>${StayDirect.escapeHtml(b.guest?.name)}</td>
            <td>Kamar ${StayDirect.escapeHtml(b.room?.room_number)}</td>
            <td>${StayDirect.formatCurrency(b.total_amount)}</td>
            <td>${StayDirect.bookingStatusBadge(b.booking_status)}</td>
        </tr>`).join('') : StayDirect.emptyStateRow(5, 'Tidak ada data pada periode ini.');
    } catch (err) {
        tbody.innerHTML = StayDirect.errorStateRow(5, err.message);
    }
}

document.getElementById('loadReportBtn').addEventListener('click', loadReports);
document.addEventListener('DOMContentLoaded', loadReports);
</script>
@endpush
