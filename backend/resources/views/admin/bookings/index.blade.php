@extends('admin.layouts.app')

@section('title', 'Manajemen Booking')
@section('page-title', 'Manajemen Booking')
@section('breadcrumb')
    <li class="breadcrumb-item active">Booking</li>
@endsection

@section('content')
<div class="card sd-card mb-4">
    <div class="card-body">
        <div class="row g-2 align-items-end">
            <div class="col-md-3">
                <label class="form-label small fw-semibold">Pencarian</label>
                <input type="search" id="filterSearch" class="form-control form-control-sm" placeholder="Kode booking / tamu / kamar...">
            </div>
            <div class="col-md-2">
                <label class="form-label small fw-semibold">Status</label>
                <select id="filterStatus" class="form-select form-select-sm">
                    <option value="">Semua Status</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="checked_in">Checked-in</option>
                    <option value="checked_out">Checked-out</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>
            <div class="col-md-2">
                <label class="form-label small fw-semibold">Check-in Dari</label>
                <input type="date" id="filterCheckIn" class="form-control form-control-sm">
            </div>
            <div class="col-md-2">
                <label class="form-label small fw-semibold">Check-out Sampai</label>
                <input type="date" id="filterCheckOut" class="form-control form-control-sm">
            </div>
            <div class="col-md-3 d-flex gap-2 justify-content-md-end">
                <button type="button" id="applyFilterBtn" class="btn btn-sm btn-outline-primary"><i class="bi bi-funnel me-1"></i>Filter</button>
                <a href="{{ route('admin.bookings.create') }}" class="btn btn-sm btn-primary"><i class="bi bi-plus-lg me-1"></i>Tambah Booking</a>
            </div>
        </div>
    </div>
</div>

<div class="card sd-card">
    <div class="table-responsive">
        <table class="table table-hover align-middle sd-table mb-0">
            <thead>
            <tr>
                <th>No</th>
                <th>Kode Booking</th>
                <th>Nama Tamu</th>
                <th>Kamar</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Total</th>
                <th>Status</th>
                <th class="text-end">Aksi</th>
            </tr>
            </thead>
            <tbody id="bookingsTableBody"></tbody>
        </table>
    </div>
    <div class="card-footer bg-transparent border-0 py-3 d-flex justify-content-between align-items-center">
        <small class="text-body-secondary" id="bookingsMetaInfo">-</small>
        <div id="bookingsPagination"></div>
    </div>
</div>

<!-- Side Drawer Edit Booking -->
<div class="offcanvas offcanvas-end sd-side-drawer" tabindex="-1" id="editBookingModal" aria-hidden="true">
    <form id="editBookingForm" class="d-flex flex-column h-100">
        <div class="offcanvas-header d-flex align-items-center justify-content-between gap-2">
            <h5 class="offcanvas-title fw-bold mb-0">Edit Booking</h5>
            <div class="d-flex align-items-center gap-2 ms-auto">
                <button type="button" class="btn btn-sm btn-outline-secondary d-none d-sm-inline-flex align-items-center gap-1" onclick="sdToggleDrawerSize(this)" title="Perbesar / Perkecil Drawer">
                    <i class="bi bi-arrows-angle-expand"></i><span>Perbesar</span>
                </button>
                <button type="button" class="btn-close m-0" data-bs-dismiss="offcanvas" aria-label="Tutup"></button>
            </div>
        </div>
        <div class="offcanvas-body flex-grow-1 overflow-auto">
            <input type="hidden" id="editBookingId">
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label small fw-semibold">Tanggal Check-in</label>
                    <input type="date" id="editCheckIn" class="form-control" required>
                </div>
                <div class="col-md-6">
                    <label class="form-label small fw-semibold">Tanggal Check-out</label>
                    <input type="date" id="editCheckOut" class="form-control" required>
                </div>
                <div class="col-md-12">
                    <label class="form-label small fw-semibold">Jumlah Tamu</label>
                    <input type="number" id="editTotalGuests" class="form-control" min="1" required>
                </div>
                <div class="col-md-12">
                    <label class="form-label small fw-semibold">Catatan</label>
                    <textarea id="editNotes" class="form-control" rows="2"></textarea>
                </div>
            </div>
        </div>
        <div class="sd-drawer-footer d-flex justify-content-end gap-2">
            <button type="button" class="btn btn-light" data-bs-dismiss="offcanvas">Batal</button>
            <button type="submit" id="saveEditBookingBtn" class="btn btn-primary">Simpan Perubahan</button>
        </div>
    </form>
</div>
@endsection

@push('scripts')
<script>
let currentPage = 1;

async function loadBookings(page = 1) {
    currentPage = page;
    const tbody = document.getElementById('bookingsTableBody');
    tbody.innerHTML = StayDirect.skeletonRows(9, 6);

    const params = new URLSearchParams({ page, per_page: 10 });
    const search = document.getElementById('filterSearch').value.trim();
    const status = document.getElementById('filterStatus').value;
    const checkIn = document.getElementById('filterCheckIn').value;
    const checkOut = document.getElementById('filterCheckOut').value;
    if (search) params.set('search', search);
    if (status) params.set('booking_status', status);
    if (checkIn) params.set('check_in_date', checkIn);
    if (checkOut) params.set('check_out_date', checkOut);

    try {
        const res = await StayDirect.api(`/bookings?${params.toString()}`);
        const { items, meta } = res.data;
        document.getElementById('bookingsMetaInfo').textContent = `Total ${meta.total} booking`;

        if (!items.length) {
            tbody.innerHTML = StayDirect.emptyStateRow(9, 'Tidak ada data booking.');
            StayDirect.renderPagination(document.getElementById('bookingsPagination'), meta, loadBookings);
            return;
        }

        const offset = (meta.current_page - 1) * meta.per_page;
        tbody.innerHTML = items.map((b, idx) => {
            const canEdit = ['pending', 'confirmed'].includes(b.booking_status);
            const canConfirm = b.booking_status === 'pending';
            const canCheckIn = ['pending', 'confirmed'].includes(b.booking_status);

            return `<tr>
                <td>${offset + idx + 1}</td>
                <td><a href="/admin/bookings/${b.id}" class="fw-bold text-decoration-none">${StayDirect.escapeHtml(b.booking_code)}</a></td>
                <td>
                    <div class="fw-semibold">${StayDirect.escapeHtml(b.guest?.name)}</div>
                    <small class="text-body-secondary">${StayDirect.escapeHtml(b.guest?.phone)}</small>
                </td>
                <td><span class="badge bg-light text-dark border">${StayDirect.escapeHtml(b.room?.room_number)}</span> <small class="text-body-secondary">${StayDirect.escapeHtml(b.room?.room_type?.name)}</small></td>
                <td class="small">${StayDirect.formatDate(b.check_in_date)}</td>
                <td class="small">${StayDirect.formatDate(b.check_out_date)}</td>
                <td class="fw-semibold">${StayDirect.formatCurrency(b.total_amount)}</td>
                <td>${StayDirect.bookingStatusBadge(b.booking_status)}</td>
                <td class="text-end text-nowrap">
                    <a href="/admin/bookings/${b.id}" class="btn btn-sm btn-light border" title="Detail"><i class="bi bi-eye"></i></a>
                    ${canEdit ? `<button class="btn btn-sm btn-light border" onclick='openEditBooking(${JSON.stringify({id:b.id, check_in_date:b.check_in_date, check_out_date:b.check_out_date, total_guests:b.total_guests, notes:b.notes||""})})' title="Edit"><i class="bi bi-pencil"></i></button>` : ''}
                    ${canConfirm ? `<button class="btn btn-sm btn-outline-info" onclick="confirmBooking(${b.id}, this)" title="Confirm"><i class="bi bi-check2-circle"></i></button>` : ''}
                    ${canCheckIn ? `<a href="/admin/check-in?booking_code=${encodeURIComponent(b.booking_code)}" class="btn btn-sm btn-outline-primary" title="Check-in"><i class="bi bi-box-arrow-in-right"></i></a>` : ''}
                    ${canEdit ? `<button class="btn btn-sm btn-outline-danger" onclick="cancelBooking(${b.id}, this)" title="Batalkan"><i class="bi bi-x-circle"></i></button>` : ''}
                </td>
            </tr>`;
        }).join('');

        StayDirect.renderPagination(document.getElementById('bookingsPagination'), meta, loadBookings);
    } catch (err) {
        tbody.innerHTML = StayDirect.errorStateRow(9, err.message);
    }
}

function openEditBooking(b) {
    document.getElementById('editBookingId').value = b.id;
    document.getElementById('editCheckIn').value = b.check_in_date;
    document.getElementById('editCheckOut').value = b.check_out_date;
    document.getElementById('editTotalGuests').value = b.total_guests;
    document.getElementById('editNotes').value = b.notes || '';
    bootstrap.Offcanvas.getOrCreateInstance(document.getElementById('editBookingModal')).show();
}

async function confirmBooking(id, btn) {
    const ok = await StayDirect.confirmModal({
        title: 'Konfirmasi Booking',
        message: 'Konfirmasi reservasi ini sekarang?',
        confirmText: 'Konfirmasi',
        confirmClass: 'btn-primary',
    });
    if (!ok) return;

    StayDirect.setBtnLoading(btn, true, '');
    try {
        await StayDirect.api(`/bookings/${id}/confirm`, { method: 'PATCH' });
        StayDirect.toast('Booking berhasil dikonfirmasi.');
        loadBookings(currentPage);
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
        StayDirect.setBtnLoading(btn, false);
    }
}

async function cancelBooking(id, btn) {
    const ok = await StayDirect.confirmModal({
        title: 'Batalkan Booking',
        message: 'Apakah Anda yakin ingin membatalkan booking ini? Ketersediaan kamar akan dilepaskan.',
        confirmText: 'Ya, Batalkan',
        confirmClass: 'btn-danger',
    });
    if (!ok) return;

    StayDirect.setBtnLoading(btn, true, '');
    try {
        await StayDirect.api(`/bookings/${id}/cancel`, {
            method: 'PATCH',
            body: JSON.stringify({ reason: 'Dibatalkan oleh admin' }),
        });
        StayDirect.toast('Booking berhasil dibatalkan.');
        loadBookings(currentPage);
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
        StayDirect.setBtnLoading(btn, false);
    }
}

document.getElementById('editBookingForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('editBookingId').value;
    const btn = document.getElementById('saveEditBookingBtn');
    StayDirect.setBtnLoading(btn, true);

    try {
        await StayDirect.api(`/bookings/${id}`, {
            method: 'PUT',
            body: JSON.stringify({
                check_in_date: document.getElementById('editCheckIn').value,
                check_out_date: document.getElementById('editCheckOut').value,
                total_guests: Number(document.getElementById('editTotalGuests').value),
                notes: document.getElementById('editNotes').value,
            }),
        });
        bootstrap.Offcanvas.getInstance(document.getElementById('editBookingModal')).hide();
        StayDirect.toast('Booking berhasil diperbarui.');
        loadBookings(currentPage);
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    } finally {
        StayDirect.setBtnLoading(btn, false);
    }
});

document.getElementById('applyFilterBtn').addEventListener('click', () => loadBookings(1));
document.addEventListener('DOMContentLoaded', () => {
    const q = new URLSearchParams(window.location.search).get('search');
    if (q) document.getElementById('filterSearch').value = q;
    loadBookings(1);
});
</script>
@endpush
