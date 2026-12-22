@extends('admin.layouts.app')

@section('title', 'Check-in Tamu')
@section('page-title', 'Proses Check-in')
@section('breadcrumb')
    <li class="breadcrumb-item active">Check-in</li>
@endsection

@section('content')
<div class="row g-3 mb-4">
    <div class="col-md-4">
        <div class="card sd-card"><div class="card-body d-flex justify-content-between align-items-center">
            <div><div class="text-body-secondary small">Jadwal Check-in Hari Ini</div><h4 class="fw-bold mb-0" id="ciStatToday">-</h4></div>
            <span class="sd-stat-icon bg-primary-subtle text-primary"><i class="bi bi-calendar-event"></i></span>
        </div></div>
    </div>
    <div class="col-md-4">
        <div class="card sd-card"><div class="card-body d-flex justify-content-between align-items-center">
            <div><div class="text-body-secondary small">Menunggu Check-in</div><h4 class="fw-bold mb-0 text-warning" id="ciStatWaiting">-</h4></div>
            <span class="sd-stat-icon bg-warning-subtle text-warning"><i class="bi bi-hourglass-split"></i></span>
        </div></div>
    </div>
    <div class="col-md-4">
        <div class="card sd-card"><div class="card-body d-flex justify-content-between align-items-center">
            <div><div class="text-body-secondary small">Total Sudah Check-in</div><h4 class="fw-bold mb-0 text-success" id="ciStatDone">-</h4></div>
            <span class="sd-stat-icon bg-success-subtle text-success"><i class="bi bi-check-circle"></i></span>
        </div></div>
    </div>
</div>

<div class="card sd-card mb-4">
    <div class="card-header bg-transparent border-0 pt-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <h6 class="fw-bold mb-0">Daftar Tamu Akan Check-in</h6>
        <div class="d-flex gap-2">
            <input type="search" id="ciSearchCode" class="form-control form-control-sm" placeholder="Cari kode booking...">
            <button id="ciSearchBtn" class="btn btn-sm btn-primary">Cari</button>
        </div>
    </div>
    <div class="table-responsive">
        <table class="table table-hover align-middle sd-table mb-0">
            <thead>
            <tr><th>No</th><th>Kode Booking</th><th>Nama Tamu</th><th>Kamar</th><th>Jadwal Check-in</th><th>Status</th><th class="text-end">Aksi</th></tr>
            </thead>
            <tbody id="ciPendingBody"></tbody>
        </table>
    </div>
</div>

<div class="card sd-card">
    <div class="card-header bg-transparent border-0 pt-3"><h6 class="fw-bold mb-0">Riwayat Check-in</h6></div>
    <div class="table-responsive">
        <table class="table table-hover align-middle sd-table mb-0">
            <thead>
            <tr><th>Kode Booking</th><th>Tamu</th><th>Kamar</th><th>Waktu Check-in Aktual</th><th>Deposit</th><th>Petugas</th></tr>
            </thead>
            <tbody id="ciHistoryBody"></tbody>
        </table>
    </div>
</div>

<!-- Side Drawer Check-in -->
<div class="offcanvas offcanvas-end sd-side-drawer" tabindex="-1" id="checkInModal" aria-hidden="true">
    <form id="checkInForm" class="d-flex flex-column h-100">
        <div class="offcanvas-header d-flex align-items-center justify-content-between gap-2">
            <h5 class="offcanvas-title fw-bold mb-0">Konfirmasi Check-in Tamu</h5>
            <div class="d-flex align-items-center gap-2 ms-auto">
                <button type="button" class="btn btn-sm btn-outline-secondary d-none d-sm-inline-flex align-items-center gap-1" onclick="sdToggleDrawerSize(this)" title="Perbesar / Perkecil Drawer">
                    <i class="bi bi-arrows-angle-expand"></i><span>Perbesar</span>
                </button>
                <button type="button" class="btn-close m-0" data-bs-dismiss="offcanvas" aria-label="Tutup"></button>
            </div>
        </div>
        <div class="offcanvas-body flex-grow-1 overflow-auto">
            <input type="hidden" id="ciBookingId">
            <div class="row g-3 bg-body-tertiary p-3 rounded-3 mb-3 small">
                <div class="col-md-4"><span class="text-body-secondary d-block">Kode Booking</span><strong id="ciMCode">-</strong></div>
                <div class="col-md-4"><span class="text-body-secondary d-block">Nama Tamu</span><strong id="ciMGuest">-</strong></div>
                <div class="col-md-4"><span class="text-body-secondary d-block">Nomor HP</span><strong id="ciMPhone">-</strong></div>
                <div class="col-md-4"><span class="text-body-secondary d-block">Kamar / Tipe</span><strong id="ciMRoom">-</strong></div>
                <div class="col-md-4"><span class="text-body-secondary d-block">Jadwal Menginap</span><strong id="ciMDates">-</strong></div>
                <div class="col-md-4"><span class="text-body-secondary d-block">Total & Status Bayar</span><strong id="ciMPayment">-</strong></div>
            </div>

            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label small fw-semibold">Tipe Identitas</label>
                    <select id="ciIdType" class="form-select">
                        <option value="ktp">KTP</option>
                        <option value="passport">Passport</option>
                        <option value="sim">SIM</option>
                        <option value="kitas">KITAS</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label class="form-label small fw-semibold">Nomor Identitas</label>
                    <input type="text" id="ciIdNumber" class="form-control" placeholder="Nomor KTP / Passport">
                </div>
                <div class="col-md-6">
                    <label class="form-label small fw-semibold">Deposit Jaminan (Rp)</label>
                    <input type="number" id="ciDeposit" class="form-control" value="0" min="0">
                </div>
                <div class="col-md-6">
                    <label class="form-label small fw-semibold">Metode Deposit</label>
                    <select id="ciDepositMethod" class="form-select">
                        <option value="cash">Cash</option>
                        <option value="qris">QRIS</option>
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="debit_card">Debit Card</option>
                        <option value="credit_card">Credit Card</option>
                    </select>
                </div>
                <div class="col-12">
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" id="ciIdentityVerified" required>
                        <label class="form-check-label small fw-semibold" for="ciIdentityVerified">
                            Saya telah memverifikasi identitas asli tamu sesuai data booking
                        </label>
                    </div>
                    <div class="form-check mt-1">
                        <input class="form-check-input" type="checkbox" id="ciAllowEarly">
                        <label class="form-check-label small" for="ciAllowEarly">
                            Izinkan early check-in (jika sebelum tanggal jadwal)
                        </label>
                    </div>
                </div>
            </div>
        </div>
        <div class="sd-drawer-footer d-flex justify-content-end gap-2">
            <button type="button" class="btn btn-light" data-bs-dismiss="offcanvas">Batal</button>
            <button type="submit" id="confirmCheckInBtn" class="btn btn-primary px-4">Konfirmasi Check-in</button>
        </div>
    </form>
</div>
@endsection

@push('scripts')
<script>
async function loadCheckInData() {
    const pendingBody = document.getElementById('ciPendingBody');
    const historyBody = document.getElementById('ciHistoryBody');
    pendingBody.innerHTML = StayDirect.skeletonRows(7, 4);
    historyBody.innerHTML = StayDirect.skeletonRows(6, 4);

    const search = document.getElementById('ciSearchCode').value.trim();

    try {
        const [todayRes, pendingAllRes, historyRes] = await Promise.all([
            StayDirect.api('/check-ins/today'),
            StayDirect.api(`/bookings?per_page=20${search ? '&search=' + encodeURIComponent(search) : ''}`),
            StayDirect.api('/check-ins?per_page=10'),
        ]);

        const waitingItems = (pendingAllRes.data.items || []).filter(b => ['pending', 'confirmed'].includes(b.booking_status));
        const historyItems = historyRes.data.items || [];

        document.getElementById('ciStatToday').textContent = todayRes.data.meta?.total ?? (todayRes.data.items || []).length;
        document.getElementById('ciStatWaiting').textContent = waitingItems.length;
        document.getElementById('ciStatDone').textContent = historyRes.data.meta?.total ?? historyItems.length;

        pendingBody.innerHTML = waitingItems.length
            ? waitingItems.map((b, i) => `<tr>
                <td>${i + 1}</td>
                <td class="fw-bold">${StayDirect.escapeHtml(b.booking_code)}</td>
                <td>${StayDirect.escapeHtml(b.guest?.name)}</td>
                <td>Kamar ${StayDirect.escapeHtml(b.room?.room_number)}</td>
                <td>${StayDirect.formatDate(b.check_in_date)}</td>
                <td>${StayDirect.bookingStatusBadge(b.booking_status)}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-primary" onclick='openCheckInModal(${JSON.stringify(b)})'>
                        <i class="bi bi-box-arrow-in-right me-1"></i>Check-in
                    </button>
                </td>
            </tr>`).join('')
            : StayDirect.emptyStateRow(7, 'Tidak ada tamu menunggu check-in.');

        historyBody.innerHTML = historyItems.length
            ? historyItems.map(c => `<tr>
                <td class="fw-semibold">${StayDirect.escapeHtml(c.booking?.booking_code)}</td>
                <td>${StayDirect.escapeHtml(c.guest?.name)}</td>
                <td>Kamar ${StayDirect.escapeHtml(c.room?.room_number)}</td>
                <td class="small">${StayDirect.formatDateTime(c.actual_check_in_at)}</td>
                <td>${StayDirect.formatCurrency(c.deposit_amount)}</td>
                <td class="small">${StayDirect.escapeHtml(c.checked_in_by_user?.name || '-')}</td>
            </tr>`).join('')
            : StayDirect.emptyStateRow(6, 'Belum ada riwayat check-in.');
    } catch (err) {
        pendingBody.innerHTML = StayDirect.errorStateRow(7, err.message);
    }
}

function openCheckInModal(b) {
    document.getElementById('ciBookingId').value = b.id;
    document.getElementById('ciMCode').textContent = b.booking_code;
    document.getElementById('ciMGuest').textContent = `${b.guest?.name || '-'} (${b.total_guests} tamu)`;
    document.getElementById('ciMPhone').textContent = b.guest?.phone || '-';
    document.getElementById('ciMRoom').textContent = `Kamar ${b.room?.room_number || '-'} (${b.room?.room_type?.name || '-'})`;
    document.getElementById('ciMDates').textContent = `${StayDirect.formatDate(b.check_in_date)} - ${StayDirect.formatDate(b.check_out_date)} (${b.total_nights} mlm)`;
    document.getElementById('ciMPayment').textContent = `${StayDirect.formatCurrency(b.total_amount)} (${(b.payment_status || '').toUpperCase()})`;
    document.getElementById('ciIdType').value = b.guest?.identity_type || 'ktp';
    document.getElementById('ciIdNumber').value = b.guest?.identity_number || '';
    document.getElementById('ciIdentityVerified').checked = false;
    bootstrap.Offcanvas.getOrCreateInstance(document.getElementById('checkInModal')).show();
}

document.getElementById('checkInForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('ciBookingId').value;
    const btn = document.getElementById('confirmCheckInBtn');
    StayDirect.setBtnLoading(btn, true, 'Memproses...');

    try {
        await StayDirect.api(`/bookings/${id}/check-in`, {
            method: 'POST',
            body: JSON.stringify({
                identity_verified: document.getElementById('ciIdentityVerified').checked,
                verified_identity_type: document.getElementById('ciIdType').value,
                verified_identity_number: document.getElementById('ciIdNumber').value.trim() || null,
                deposit_amount: Number(document.getElementById('ciDeposit').value || 0),
                deposit_payment_method: document.getElementById('ciDepositMethod').value,
                allow_early_check_in: document.getElementById('ciAllowEarly').checked,
            }),
        });
        bootstrap.Offcanvas.getInstance(document.getElementById('checkInModal')).hide();
        StayDirect.toast('Check-in berhasil diproses! Status kamar kini Occupied.');
        loadCheckInData();
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    } finally {
        StayDirect.setBtnLoading(btn, false);
    }
});

document.getElementById('ciSearchBtn').addEventListener('click', loadCheckInData);
document.addEventListener('DOMContentLoaded', () => {
    const q = new URLSearchParams(window.location.search).get('booking_code');
    if (q) document.getElementById('ciSearchCode').value = q;
    loadCheckInData();
});
</script>
@endpush
