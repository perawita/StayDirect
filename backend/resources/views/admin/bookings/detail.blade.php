@extends('admin.layouts.app')

@section('title', 'Detail Booking')
@section('page-title', 'Detail Booking')
@section('breadcrumb')
    <li class="breadcrumb-item"><a href="{{ route('admin.bookings.index') }}">Booking</a></li>
    <li class="breadcrumb-item active">Detail</li>
@endsection

@section('content')
<div id="bookingDetailContainer">
    <div class="card sd-card p-4"><span class="sd-skeleton" style="height:180px;"></span></div>
</div>
@endsection

@push('scripts')
<script>
const BOOKING_ID = {{ $bookingId }};

async function loadBookingDetail() {
    const container = document.getElementById('bookingDetailContainer');
    try {
        const [bookingRes, paymentsRes] = await Promise.all([
            StayDirect.api(`/bookings/${BOOKING_ID}`),
            StayDirect.api(`/bookings/${BOOKING_ID}/payments`),
        ]);
        const b = bookingRes.data;
        const p = paymentsRes.data;

        container.innerHTML = `
            <div class="row g-4">
                <div class="col-lg-8">
                    <div class="card sd-card mb-4">
                        <div class="card-body p-4">
                            <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                                <div>
                                    <h4 class="fw-bold mb-1">${StayDirect.escapeHtml(b.booking_code)}</h4>
                                    <div class="d-flex gap-2">${StayDirect.bookingStatusBadge(b.booking_status)} ${StayDirect.paymentStatusBadge(b.payment_status)}</div>
                                </div>
                                <div class="d-flex gap-2">
                                    ${b.booking_status === 'pending' ? `<button class="btn btn-sm btn-info text-white" onclick="actionConfirm()"><i class="bi bi-check2-circle me-1"></i>Confirm</button>` : ''}
                                    ${['pending','confirmed'].includes(b.booking_status) ? `<a href="/admin/check-in?booking_code=${encodeURIComponent(b.booking_code)}" class="btn btn-sm btn-primary"><i class="bi bi-box-arrow-in-right me-1"></i>Check-in</a>` : ''}
                                    ${b.booking_status === 'checked_in' ? `<a href="/admin/check-out" class="btn btn-sm btn-success"><i class="bi bi-box-arrow-right me-1"></i>Check-out</a>` : ''}
                                </div>
                            </div>
                            <hr>
                            <div class="row g-3 small">
                                <div class="col-md-6">
                                    <div class="text-body-secondary">Tamu</div>
                                    <div class="fw-bold fs-6">${StayDirect.escapeHtml(b.guest?.name)}</div>
                                    <div>${StayDirect.escapeHtml(b.guest?.phone)} &bull; ${StayDirect.escapeHtml(b.guest?.email || '-')}</div>
                                </div>
                                <div class="col-md-6">
                                    <div class="text-body-secondary">Kamar</div>
                                    <div class="fw-bold fs-6">Kamar ${StayDirect.escapeHtml(b.room?.room_number)} (${StayDirect.escapeHtml(b.room?.room_type?.name)})</div>
                                    <div>Lantai ${b.room?.floor} &bull; ${b.total_guests} Tamu</div>
                                </div>
                                <div class="col-md-4">
                                    <div class="text-body-secondary">Check-in</div>
                                    <div class="fw-semibold">${StayDirect.formatDate(b.check_in_date)}</div>
                                </div>
                                <div class="col-md-4">
                                    <div class="text-body-secondary">Check-out</div>
                                    <div class="fw-semibold">${StayDirect.formatDate(b.check_out_date)}</div>
                                </div>
                                <div class="col-md-4">
                                    <div class="text-body-secondary">Durasi</div>
                                    <div class="fw-semibold">${b.total_nights} Malam</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="card sd-card">
                        <div class="card-header bg-transparent border-0 pt-3"><h6 class="fw-bold mb-0">Riwayat Pembayaran</h6></div>
                        <div class="table-responsive">
                            <table class="table table-hover align-middle sd-table mb-0">
                                <thead><tr><th>Kode Transaksi</th><th>Tipe</th><th>Metode</th><th>Nominal</th><th>Tanggal</th></tr></thead>
                                <tbody>
                                    ${(p.payments || []).length ? p.payments.map(item => `<tr>
                                        <td class="fw-semibold">${StayDirect.escapeHtml(item.transaction_code)}</td>
                                        <td><span class="badge bg-light text-dark border">${StayDirect.escapeHtml(item.payment_type)}</span></td>
                                        <td>${StayDirect.escapeHtml(item.payment_method)}</td>
                                        <td class="fw-semibold">${StayDirect.formatCurrency(item.amount)}</td>
                                        <td class="small">${StayDirect.formatDateTime(item.payment_date)}</td>
                                    </tr>`).join('') : StayDirect.emptyStateRow(5, 'Belum ada transaksi pembayaran.')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div class="col-lg-4">
                    <div class="card sd-card">
                        <div class="card-body p-4">
                            <h6 class="fw-bold mb-3">Ringkasan Biaya</h6>
                            <div class="d-flex justify-content-between mb-2 small"><span>Harga/Malam</span><span>${StayDirect.formatCurrency(b.price_per_night)}</span></div>
                            <div class="d-flex justify-content-between mb-2 small"><span>Subtotal</span><span>${StayDirect.formatCurrency(b.subtotal)}</span></div>
                            <div class="d-flex justify-content-between mb-2 small"><span>Biaya Tambahan</span><span>${StayDirect.formatCurrency(b.additional_fee)}</span></div>
                            <div class="d-flex justify-content-between mb-2 small"><span>Diskon</span><span>- ${StayDirect.formatCurrency(b.discount)}</span></div>
                            <hr>
                            <div class="d-flex justify-content-between fw-bold mb-2"><span>Total Tagihan</span><span>${StayDirect.formatCurrency(b.total_amount)}</span></div>
                            <div class="d-flex justify-content-between small text-success mb-2"><span>Sudah Dibayar</span><span>${StayDirect.formatCurrency(b.paid_amount)}</span></div>
                            <div class="d-flex justify-content-between small text-info mb-2"><span>Deposit Jaminan</span><span>${StayDirect.formatCurrency(b.deposit_amount)}</span></div>
                            <div class="d-flex justify-content-between fw-bold text-danger"><span>Sisa Tagihan</span><span>${StayDirect.formatCurrency(b.remaining_amount)}</span></div>
                        </div>
                    </div>
                </div>
            </div>`;
    } catch (err) {
        container.innerHTML = `<div class="alert alert-danger">${StayDirect.escapeHtml(err.message)}</div>`;
    }
}

async function actionConfirm() {
    try {
        await StayDirect.api(`/bookings/${BOOKING_ID}/confirm`, { method: 'PATCH' });
        StayDirect.toast('Booking dikonfirmasi.');
        loadBookingDetail();
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    }
}

document.addEventListener('DOMContentLoaded', loadBookingDetail);
</script>
@endpush
