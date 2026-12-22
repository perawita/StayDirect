@extends('admin.layouts.app')

@section('title', 'Tambah Booking')
@section('page-title', 'Tambah Booking Baru')
@section('breadcrumb')
    <li class="breadcrumb-item"><a href="{{ route('admin.bookings.index') }}">Booking</a></li>
    <li class="breadcrumb-item active">Tambah</li>
@endsection

@section('content')
<div class="row g-4">
    <div class="col-lg-8">
        <form id="createBookingForm" class="card sd-card">
            <div class="card-body p-4">
                <h6 class="fw-bold mb-3"><i class="bi bi-person-vcard me-2 text-primary"></i>Informasi Tamu</h6>
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Pilih Tamu Existing (Opsional)</label>
                    <select id="existingGuestSelect" class="form-select">
                        <option value="">-- Tamu Baru (Isi Form di Bawah) --</option>
                    </select>
                </div>
                <div class="row g-3 mb-4" id="newGuestFields">
                    <div class="col-md-4">
                        <label class="form-label small fw-semibold">Nama Tamu <span class="text-danger">*</span></label>
                        <input type="text" id="guestName" class="form-control" required>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label small fw-semibold">Nomor HP <span class="text-danger">*</span></label>
                        <input type="text" id="guestPhone" class="form-control" required>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label small fw-semibold">Email</label>
                        <input type="email" id="guestEmail" class="form-control">
                    </div>
                </div>

                <hr class="my-4">

                <h6 class="fw-bold mb-3"><i class="bi bi-calendar2-week me-2 text-primary"></i>Detail Menginap & Kamar</h6>
                <div class="row g-3">
                    <div class="col-md-4">
                        <label class="form-label small fw-semibold">Tanggal Check-in <span class="text-danger">*</span></label>
                        <input type="date" id="checkInDate" class="form-control" required>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label small fw-semibold">Tanggal Check-out <span class="text-danger">*</span></label>
                        <input type="date" id="checkOutDate" class="form-control" required>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label small fw-semibold">Jumlah Tamu <span class="text-danger">*</span></label>
                        <input type="number" id="totalGuests" class="form-control" value="1" min="1" required>
                    </div>
                    <div class="col-md-5">
                        <label class="form-label small fw-semibold">Tipe Kamar</label>
                        <select id="roomTypeSelect" class="form-select">
                            <option value="">Semua Tipe Kamar</option>
                        </select>
                    </div>
                    <div class="col-md-7">
                        <label class="form-label small fw-semibold">Kamar Tersedia <span class="text-danger">*</span></label>
                        <select id="roomSelect" class="form-select" required>
                            <option value="">Pilih tanggal check-in & check-out terlebih dahulu</option>
                        </select>
                    </div>
                    <div class="col-12">
                        <label class="form-label small fw-semibold">Catatan</label>
                        <textarea id="bookingNotes" class="form-control" rows="2" placeholder="Permintaan khusus tamu..."></textarea>
                    </div>
                </div>

                <div class="mt-4 d-flex gap-2 justify-content-end">
                    <a href="{{ route('admin.bookings.index') }}" class="btn btn-light">Batal</a>
                    <button type="submit" id="submitBookingBtn" class="btn btn-primary px-4">
                        <i class="bi bi-check2-circle me-1"></i> Buat Booking
                    </button>
                </div>
            </div>
        </form>
    </div>

    <div class="col-lg-4">
        <div class="card sd-card">
            <div class="card-body p-4">
                <h6 class="fw-bold mb-3">Ringkasan Estimasi</h6>
                <div class="d-flex justify-content-between mb-2 small">
                    <span class="text-body-secondary">Harga per Malam</span>
                    <strong id="summaryPricePerNight">Rp 0</strong>
                </div>
                <div class="d-flex justify-content-between mb-2 small">
                    <span class="text-body-secondary">Durasi Menginap</span>
                    <strong id="summaryNights">0 Malam</strong>
                </div>
                <hr>
                <div class="d-flex justify-content-between align-items-center">
                    <span class="fw-semibold">Estimasi Total</span>
                    <h5 class="fw-bold text-primary mb-0" id="summaryTotal">Rp 0</h5>
                </div>
                <div class="alert alert-info small mt-3 mb-0">
                    <i class="bi bi-shield-check me-1"></i> Total harga final & pencegahan double booking divalidasi langsung oleh backend.
                </div>
            </div>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
let availableRoomsData = [];

document.addEventListener('DOMContentLoaded', async () => {
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    document.getElementById('checkInDate').value = today;
    document.getElementById('checkOutDate').value = tomorrow;

    try {
        const [guestsRes, typesRes] = await Promise.all([
            StayDirect.api('/guests?per_page=100'),
            StayDirect.api('/room-types?per_page=100&is_active=1'),
        ]);

        const guestSelect = document.getElementById('existingGuestSelect');
        (guestsRes.data.items || []).forEach(g => {
            const opt = new Option(`${g.name} (${g.phone})`, g.id);
            opt.dataset.guest = JSON.stringify(g);
            guestSelect.add(opt);
        });

        const typeSelect = document.getElementById('roomTypeSelect');
        (typesRes.data.items || []).forEach(t => {
            typeSelect.add(new Option(`${t.name} - ${StayDirect.formatCurrency(t.base_price)}`, t.id));
        });

        await refreshAvailableRooms();
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    }
});

document.getElementById('existingGuestSelect').addEventListener('change', (e) => {
    const opt = e.target.selectedOptions[0];
    const hasGuest = Boolean(e.target.value);
    if (hasGuest && opt.dataset.guest) {
        const g = JSON.parse(opt.dataset.guest);
        document.getElementById('guestName').value = g.name || '';
        document.getElementById('guestPhone').value = g.phone || '';
        document.getElementById('guestEmail').value = g.email || '';
    }
    ['guestName', 'guestPhone', 'guestEmail'].forEach(id => {
        document.getElementById(id).readOnly = hasGuest;
    });
});

async function refreshAvailableRooms() {
    const checkIn = document.getElementById('checkInDate').value;
    const checkOut = document.getElementById('checkOutDate').value;
    const roomTypeId = document.getElementById('roomTypeSelect').value;
    const guests = document.getElementById('totalGuests').value;
    const roomSelect = document.getElementById('roomSelect');

    if (!checkIn || !checkOut || checkOut <= checkIn) {
        roomSelect.innerHTML = '<option value="">Tanggal check-out harus lebih besar dari check-in</option>';
        updateSummary();
        return;
    }

    const params = new URLSearchParams({ check_in_date: checkIn, check_out_date: checkOut });
    if (roomTypeId) params.set('room_type_id', roomTypeId);
    if (guests) params.set('guests', guests);

    try {
        const res = await StayDirect.api(`/rooms/availability?${params.toString()}`);
        availableRoomsData = res.data.rooms || [];
        if (!availableRoomsData.length) {
            roomSelect.innerHTML = '<option value="">Tidak ada kamar tersedia pada tanggal ini</option>';
        } else {
            roomSelect.innerHTML = availableRoomsData.map(item =>
                `<option value="${item.room.id}" data-price="${item.room.price_per_night}" data-nights="${item.total_nights}" data-total="${item.estimated_total}">
                    Kamar ${StayDirect.escapeHtml(item.room.room_number)} (${StayDirect.escapeHtml(item.room.room_type?.name)}) - Kap ${item.room.capacity} org - ${StayDirect.formatCurrency(item.room.price_per_night)}/mlm
                </option>`
            ).join('');
        }
        updateSummary();
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    }
}

function updateSummary() {
    const opt = document.getElementById('roomSelect').selectedOptions[0];
    if (!opt || !opt.dataset.price) {
        document.getElementById('summaryPricePerNight').textContent = 'Rp 0';
        document.getElementById('summaryNights').textContent = '0 Malam';
        document.getElementById('summaryTotal').textContent = 'Rp 0';
        return;
    }
    document.getElementById('summaryPricePerNight').textContent = StayDirect.formatCurrency(opt.dataset.price);
    document.getElementById('summaryNights').textContent = `${opt.dataset.nights} Malam`;
    document.getElementById('summaryTotal').textContent = StayDirect.formatCurrency(opt.dataset.total);
}

['checkInDate', 'checkOutDate', 'roomTypeSelect', 'totalGuests'].forEach(id => {
    document.getElementById(id).addEventListener('change', refreshAvailableRooms);
});
document.getElementById('roomSelect').addEventListener('change', updateSummary);

document.getElementById('createBookingForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submitBookingBtn');
    StayDirect.setBtnLoading(btn, true, 'Menyimpan...');

    try {
        let guestId = document.getElementById('existingGuestSelect').value;
        if (!guestId) {
            const guestRes = await StayDirect.api('/guests', {
                method: 'POST',
                body: JSON.stringify({
                    name: document.getElementById('guestName').value.trim(),
                    phone: document.getElementById('guestPhone').value.trim(),
                    email: document.getElementById('guestEmail').value.trim() || null,
                }),
            });
            guestId = guestRes.data.id;
        }

        const bookingRes = await StayDirect.api('/bookings', {
            method: 'POST',
            body: JSON.stringify({
                guest_id: Number(guestId),
                room_id: Number(document.getElementById('roomSelect').value),
                check_in_date: document.getElementById('checkInDate').value,
                check_out_date: document.getElementById('checkOutDate').value,
                total_guests: Number(document.getElementById('totalGuests').value),
                notes: document.getElementById('bookingNotes').value.trim() || null,
            }),
        });

        StayDirect.toast(`Booking ${bookingRes.data.booking_code} berhasil dibuat!`);
        setTimeout(() => { window.location.href = `/admin/bookings/${bookingRes.data.id}`; }, 700);
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
        StayDirect.setBtnLoading(btn, false);
    }
});
</script>
@endpush
