@extends('admin.layouts.app')

@section('title', 'Pembayaran')
@section('page-title', 'Manajemen Pembayaran')
@section('breadcrumb')
    <li class="breadcrumb-item active">Pembayaran</li>
@endsection

@section('content')
<div class="card sd-card mb-4">
    <div class="card-body d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div class="d-flex gap-2">
            <input type="search" id="paySearch" class="form-control form-control-sm" placeholder="Cari kode transaksi / booking...">
            <select id="payMethodFilter" class="form-select form-select-sm">
                <option value="">Semua Metode</option>
                <option value="cash">Cash</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="qris">QRIS</option>
                <option value="debit_card">Debit Card</option>
                <option value="credit_card">Credit Card</option>
                <option value="e_wallet">E-Wallet</option>
            </select>
            <button id="payFilterBtn" class="btn btn-sm btn-outline-primary">Filter</button>
        </div>
        <button class="btn btn-sm btn-primary" data-bs-toggle="offcanvas" data-bs-target="#newPaymentModal">
            <i class="bi bi-plus-lg me-1"></i>Catat Pembayaran
        </button>
    </div>
</div>

<div class="card sd-card">
    <div class="table-responsive">
        <table class="table table-hover align-middle sd-table mb-0">
            <thead><tr><th>Kode Transaksi</th><th>Booking</th><th>Tipe</th><th>Metode</th><th>Nominal</th><th>Status</th><th>Tanggal</th></tr></thead>
            <tbody id="paymentsTableBody"></tbody>
        </table>
    </div>
    <div class="card-footer bg-transparent border-0 py-3 d-flex justify-content-between align-items-center">
        <small class="text-body-secondary" id="paymentsMeta">-</small>
        <div id="paymentsPagination"></div>
    </div>
</div>

<!-- Side Drawer Catat Pembayaran -->
<div class="offcanvas offcanvas-end sd-side-drawer" tabindex="-1" id="newPaymentModal" aria-hidden="true">
    <form id="newPaymentForm" class="d-flex flex-column h-100">
        <div class="offcanvas-header d-flex align-items-center justify-content-between gap-2">
            <h5 class="offcanvas-title fw-bold mb-0">Catat Pembayaran Baru</h5>
            <div class="d-flex align-items-center gap-2 ms-auto">
                <button type="button" class="btn btn-sm btn-outline-secondary d-none d-sm-inline-flex align-items-center gap-1" onclick="sdToggleDrawerSize(this)" title="Perbesar / Perkecil Drawer">
                    <i class="bi bi-arrows-angle-expand"></i><span>Perbesar</span>
                </button>
                <button type="button" class="btn-close m-0" data-bs-dismiss="offcanvas" aria-label="Tutup"></button>
            </div>
        </div>
        <div class="offcanvas-body flex-grow-1 overflow-auto">
            <div class="mb-3">
                <label class="form-label small fw-semibold">Booking</label>
                <select id="payBookingId" class="form-select" required></select>
            </div>
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label small fw-semibold">Tipe</label>
                    <select id="payType" class="form-select">
                        <option value="booking_payment">Pembayaran Kamar</option>
                        <option value="deposit">Deposit Jaminan</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label class="form-label small fw-semibold">Metode</label>
                    <select id="payMethod" class="form-select">
                        <option value="cash">Cash</option>
                        <option value="qris">QRIS</option>
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="debit_card">Debit Card</option>
                        <option value="credit_card">Credit Card</option>
                        <option value="e_wallet">E-Wallet</option>
                    </select>
                </div>
                <div class="col-12">
                    <label class="form-label small fw-semibold">Nominal (Rp)</label>
                    <input type="number" id="payAmount" class="form-control" min="1" required>
                </div>
                <div class="col-12">
                    <label class="form-label small fw-semibold">Catatan</label>
                    <input type="text" id="payNotes" class="form-control" placeholder="Opsional">
                </div>
            </div>
        </div>
        <div class="sd-drawer-footer d-flex justify-content-end gap-2">
            <button type="button" class="btn btn-light" data-bs-dismiss="offcanvas">Batal</button>
            <button type="submit" id="savePaymentBtn" class="btn btn-primary">Simpan Pembayaran</button>
        </div>
    </form>
</div>
@endsection

@push('scripts')
<script>
async function loadPayments(page = 1) {
    const tbody = document.getElementById('paymentsTableBody');
    tbody.innerHTML = StayDirect.skeletonRows(7, 5);
    const params = new URLSearchParams({ page, per_page: 15 });
    const search = document.getElementById('paySearch').value.trim();
    const method = document.getElementById('payMethodFilter').value;
    if (search) params.set('search', search);
    if (method) params.set('payment_method', method);

    try {
        const res = await StayDirect.api(`/payments?${params.toString()}`);
        const { items, meta } = res.data;
        document.getElementById('paymentsMeta').textContent = `Total ${meta.total} transaksi`;

        tbody.innerHTML = items.length ? items.map(p => `<tr>
            <td class="fw-semibold">${StayDirect.escapeHtml(p.transaction_code)}</td>
            <td><a href="/admin/bookings/${p.booking_id}">${StayDirect.escapeHtml(p.booking?.booking_code)}</a></td>
            <td><span class="badge bg-light text-dark border">${StayDirect.escapeHtml(p.payment_type)}</span></td>
            <td>${StayDirect.escapeHtml(p.payment_method)}</td>
            <td class="fw-bold">${StayDirect.formatCurrency(p.amount)}</td>
            <td>${StayDirect.paymentStatusBadge(p.payment_status)}</td>
            <td class="small">${StayDirect.formatDateTime(p.payment_date)}</td>
        </tr>`).join('') : StayDirect.emptyStateRow(7, 'Belum ada transaksi pembayaran.');

        StayDirect.renderPagination(document.getElementById('paymentsPagination'), meta, loadPayments);
    } catch (err) {
        tbody.innerHTML = StayDirect.errorStateRow(7, err.message);
    }
}

async function loadActiveBookingsForPayment() {
    try {
        const res = await StayDirect.api('/bookings?per_page=50');
        const sel = document.getElementById('payBookingId');
        sel.innerHTML = '';
        (res.data.items || []).filter(b => b.booking_status !== 'cancelled').forEach(b => {
            sel.add(new Option(`${b.booking_code} - ${b.guest?.name} (Sisa: ${StayDirect.formatCurrency(b.remaining_amount)})`, b.id));
        });
    } catch (_) {}
}

document.getElementById('newPaymentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('savePaymentBtn');
    StayDirect.setBtnLoading(btn, true);

    try {
        await StayDirect.api('/payments', {
            method: 'POST',
            body: JSON.stringify({
                booking_id: Number(document.getElementById('payBookingId').value),
                payment_type: document.getElementById('payType').value,
                payment_method: document.getElementById('payMethod').value,
                amount: Number(document.getElementById('payAmount').value),
                notes: document.getElementById('payNotes').value.trim() || null,
                idempotency_key: `adm-pay-${Date.now()}`,
            }),
        });
        bootstrap.Offcanvas.getInstance(document.getElementById('newPaymentModal')).hide();
        StayDirect.toast('Pembayaran berhasil dicatat.');
        loadPayments(1);
        loadActiveBookingsForPayment();
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    } finally {
        StayDirect.setBtnLoading(btn, false);
    }
});

document.getElementById('payFilterBtn').addEventListener('click', () => loadPayments(1));
document.addEventListener('DOMContentLoaded', () => {
    loadPayments(1);
    loadActiveBookingsForPayment();
});
</script>
@endpush
