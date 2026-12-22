@extends('admin.layouts.app')

@section('title', 'Check-out Tamu')
@section('page-title', 'Proses Check-out')
@section('breadcrumb')
    <li class="breadcrumb-item active">Check-out</li>
@endsection

@section('content')
<div class="row g-3 mb-4">
    <div class="col-6 col-md-3">
        <div class="card sd-card"><div class="card-body">
            <div class="text-body-secondary small">Check-out Hari Ini</div>
            <h4 class="fw-bold mb-0" id="coStatToday">-</h4>
        </div></div>
    </div>
    <div class="col-6 col-md-3">
        <div class="card sd-card"><div class="card-body">
            <div class="text-body-secondary small">Masih Menginap</div>
            <h4 class="fw-bold mb-0 text-primary" id="coStatStaying">-</h4>
        </div></div>
    </div>
    <div class="col-6 col-md-3">
        <div class="card sd-card"><div class="card-body">
            <div class="text-body-secondary small">Sudah Check-out</div>
            <h4 class="fw-bold mb-0 text-success" id="coStatDone">-</h4>
        </div></div>
    </div>
    <div class="col-6 col-md-3">
        <div class="card sd-card"><div class="card-body">
            <div class="text-body-secondary small">Tagihan Belum Lunas</div>
            <h4 class="fw-bold mb-0 text-danger" id="coStatUnpaid">-</h4>
        </div></div>
    </div>
</div>

<div class="card sd-card mb-4">
    <div class="card-header bg-transparent border-0 pt-3"><h6 class="fw-bold mb-0">Tamu Sedang Menginap / Siap Check-out</h6></div>
    <div class="table-responsive">
        <table class="table table-hover align-middle sd-table mb-0">
            <thead>
            <tr><th>No</th><th>Nama Tamu</th><th>Kamar</th><th>Check-in</th><th>Check-out</th><th>Tagihan</th><th>Status</th><th class="text-end">Aksi</th></tr>
            </thead>
            <tbody id="coStayingBody"></tbody>
        </table>
    </div>
</div>

<div class="card sd-card">
    <div class="card-header bg-transparent border-0 pt-3"><h6 class="fw-bold mb-0">Riwayat Check-out & Invoice</h6></div>
    <div class="table-responsive">
        <table class="table table-hover align-middle sd-table mb-0">
            <thead>
            <tr><th>Kode Booking</th><th>Tamu</th><th>Kamar</th><th>Total Akhir</th><th>Deposit Kembali</th><th>Waktu Check-out</th><th class="text-end">Invoice</th></tr>
            </thead>
            <tbody id="coHistoryBody"></tbody>
        </table>
    </div>
</div>

<!-- Side Drawer Check-out -->
<div class="offcanvas offcanvas-end sd-side-drawer" tabindex="-1" id="checkOutModal" aria-hidden="true">
    <form id="checkOutForm" class="d-flex flex-column h-100">
        <div class="offcanvas-header d-flex align-items-center justify-content-between gap-2">
            <h5 class="offcanvas-title fw-bold mb-0">Penyelesaian Tagihan & Check-out</h5>
            <div class="d-flex align-items-center gap-2 ms-auto">
                <button type="button" class="btn btn-sm btn-outline-secondary d-none d-sm-inline-flex align-items-center gap-1" onclick="sdToggleDrawerSize(this)" title="Perbesar / Perkecil Drawer">
                    <i class="bi bi-arrows-angle-expand"></i><span>Perbesar</span>
                </button>
                <button type="button" class="btn-close m-0" data-bs-dismiss="offcanvas" aria-label="Tutup"></button>
            </div>
        </div>
        <div class="offcanvas-body flex-grow-1 overflow-auto">
            <input type="hidden" id="coBookingId">
            <div class="row g-3 bg-body-tertiary p-3 rounded-3 mb-3 small">
                <div class="col-md-4"><span class="text-body-secondary d-block">Nama Tamu</span><strong id="coMGuest">-</strong></div>
                <div class="col-md-4"><span class="text-body-secondary d-block">Kode Booking</span><strong id="coMCode">-</strong></div>
                <div class="col-md-4"><span class="text-body-secondary d-block">Nomor Kamar</span><strong id="coMRoom">-</strong></div>
            </div>

            <div class="mb-3">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <label class="form-label small fw-bold mb-0">Biaya Tambahan (Minibar, Laundry, dll)</label>
                    <button type="button" id="addChargeRowBtn" class="btn btn-sm btn-outline-primary"><i class="bi bi-plus"></i> Tambah Item</button>
                </div>
                <div id="additionalChargesList" class="d-flex flex-column gap-2"></div>
            </div>

            <div class="row g-3 mb-3">
                <div class="col-md-4">
                    <label class="form-label small fw-semibold">Denda Keterlambatan (Rp)</label>
                    <input type="number" id="coLateFee" class="form-control" value="0" min="0">
                </div>
                <div class="col-md-4">
                    <label class="form-label small fw-semibold">Metode Pembayaran</label>
                    <select id="coPaymentMethod" class="form-select">
                        <option value="cash">Cash</option>
                        <option value="qris">QRIS</option>
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="debit_card">Debit Card</option>
                        <option value="credit_card">Credit Card</option>
                        <option value="e_wallet">E-Wallet</option>
                    </select>
                </div>
                <div class="col-md-4">
                    <label class="form-label small fw-semibold">Nominal Pelunasan (Rp)</label>
                    <input type="number" id="coPaymentAmount" class="form-control fw-bold" value="0" min="0">
                </div>
            </div>

            <div class="form-check mb-3">
                <input class="form-check-input" type="checkbox" id="coUseDeposit" checked>
                <label class="form-check-label small fw-semibold" for="coUseDeposit">Gunakan deposit jaminan untuk memotong sisa tagihan</label>
            </div>

            <div class="border rounded-3 p-3 small">
                <div class="d-flex justify-content-between mb-1"><span>Biaya Kamar + Tambahan Sebelumnya</span><span id="coSumRoom">Rp 0</span></div>
                <div class="d-flex justify-content-between mb-1"><span>Biaya Tambahan Baru + Denda</span><span id="coSumExtra">Rp 0</span></div>
                <div class="d-flex justify-content-between mb-1 text-success"><span>Sudah Dibayar</span><span id="coSumPaid">Rp 0</span></div>
                <div class="d-flex justify-content-between mb-1 text-info"><span>Deposit Tersedia</span><span id="coSumDeposit">Rp 0</span></div>
                <hr class="my-2">
                <div class="d-flex justify-content-between fw-bold fs-6"><span>Sisa Harus Dibayar</span><span class="text-danger" id="coSumRemaining">Rp 0</span></div>
                <div class="d-flex justify-content-between text-success small mt-1"><span>Estimasi Pengembalian Deposit</span><span id="coSumRefund">Rp 0</span></div>
            </div>
        </div>
        <div class="sd-drawer-footer d-flex justify-content-end gap-2">
            <button type="button" class="btn btn-light" data-bs-dismiss="offcanvas">Batal</button>
            <button type="submit" id="confirmCheckOutBtn" class="btn btn-success px-4">Konfirmasi Check-out & Terbitkan Invoice</button>
        </div>
    </form>
</div>
@endsection

@push('scripts')
<script>
let activeSummary = null;

async function loadCheckOutData() {
    const stayingBody = document.getElementById('coStayingBody');
    const historyBody = document.getElementById('coHistoryBody');
    stayingBody.innerHTML = StayDirect.skeletonRows(8, 4);
    historyBody.innerHTML = StayDirect.skeletonRows(7, 4);

    try {
        const [todayRes, stayingRes, historyRes] = await Promise.all([
            StayDirect.api('/check-outs/today'),
            StayDirect.api('/check-outs/today?all_staying=1&per_page=30'),
            StayDirect.api('/check-outs?per_page=10'),
        ]);

        const stayingItems = stayingRes.data.items || [];
        const historyItems = historyRes.data.items || [];

        document.getElementById('coStatToday').textContent = todayRes.data.meta?.total ?? (todayRes.data.items || []).length;
        document.getElementById('coStatStaying').textContent = stayingItems.length;
        document.getElementById('coStatDone').textContent = historyRes.data.meta?.total ?? historyItems.length;
        document.getElementById('coStatUnpaid').textContent = stayingItems.filter(b => Number(b.remaining_amount) > 0).length;

        stayingBody.innerHTML = stayingItems.length
            ? stayingItems.map((b, i) => `<tr>
                <td>${i + 1}</td>
                <td><div class="fw-semibold">${StayDirect.escapeHtml(b.guest?.name)}</div><small class="text-body-secondary">${StayDirect.escapeHtml(b.booking_code)}</small></td>
                <td>Kamar ${StayDirect.escapeHtml(b.room?.room_number)}</td>
                <td class="small">${StayDirect.formatDate(b.check_in_date)}</td>
                <td class="small">${StayDirect.formatDate(b.check_out_date)}</td>
                <td class="fw-semibold">${StayDirect.formatCurrency(b.remaining_amount)}</td>
                <td>${StayDirect.paymentStatusBadge(b.payment_status)}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-success" onclick='openCheckOutModal(${JSON.stringify(b)})'>
                        <i class="bi bi-box-arrow-right me-1"></i>Check-out
                    </button>
                </td>
            </tr>`).join('')
            : StayDirect.emptyStateRow(8, 'Tidak ada tamu yang sedang menginap.');

        historyBody.innerHTML = historyItems.length
            ? historyItems.map(c => `<tr>
                <td class="fw-semibold">${StayDirect.escapeHtml(c.booking?.booking_code)}</td>
                <td>${StayDirect.escapeHtml(c.guest?.name)}</td>
                <td>Kamar ${StayDirect.escapeHtml(c.room?.room_number)}</td>
                <td class="fw-semibold">${StayDirect.formatCurrency(c.final_total)}</td>
                <td class="text-info">${StayDirect.formatCurrency(c.deposit_refunded)}</td>
                <td class="small">${StayDirect.formatDateTime(c.actual_check_out_at)}</td>
                <td class="text-end">
                    <a href="/admin/bookings/${c.booking_id}" class="btn btn-sm btn-light border"><i class="bi bi-receipt me-1"></i>Detail</a>
                </td>
            </tr>`).join('')
            : StayDirect.emptyStateRow(7, 'Belum ada riwayat check-out.');
    } catch (err) {
        stayingBody.innerHTML = StayDirect.errorStateRow(8, err.message);
    }
}

async function openCheckOutModal(b) {
    document.getElementById('coBookingId').value = b.id;
    document.getElementById('coMGuest').textContent = b.guest?.name || '-';
    document.getElementById('coMCode').textContent = b.booking_code;
    document.getElementById('coMRoom').textContent = `Kamar ${b.room?.room_number || '-'}`;
    document.getElementById('additionalChargesList').innerHTML = '';
    document.getElementById('coLateFee').value = 0;
    document.getElementById('coUseDeposit').checked = true;

    try {
        const res = await StayDirect.api(`/bookings/${b.id}/checkout-summary`);
        activeSummary = res.data;
        recalculateCheckOutModal();
        bootstrap.Offcanvas.getOrCreateInstance(document.getElementById('checkOutModal')).show();
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    }
}

function recalculateCheckOutModal() {
    if (!activeSummary) return;
    let newExtra = 0;
    document.querySelectorAll('.co-charge-row').forEach(row => {
        const qty = Number(row.querySelector('.co-qty').value || 0);
        const price = Number(row.querySelector('.co-price').value || 0);
        newExtra += qty * price;
    });
    const lateFee = Number(document.getElementById('coLateFee').value || 0);
    const useDeposit = document.getElementById('coUseDeposit').checked;

    const baseTotal = Number(activeSummary.final_total || 0);
    const finalTotal = baseTotal + newExtra + lateFee;
    const paid = Number(activeSummary.paid_amount || 0);
    const deposit = Number(activeSummary.deposit_available || 0);

    const due = Math.max(0, finalTotal - paid);
    const depositUsed = useDeposit ? Math.min(deposit, due) : 0;
    const depositRefund = Math.max(0, deposit - depositUsed);
    const remaining = Math.max(0, due - depositUsed);

    document.getElementById('coSumRoom').textContent = StayDirect.formatCurrency(baseTotal);
    document.getElementById('coSumExtra').textContent = StayDirect.formatCurrency(newExtra + lateFee);
    document.getElementById('coSumPaid').textContent = StayDirect.formatCurrency(paid);
    document.getElementById('coSumDeposit').textContent = StayDirect.formatCurrency(deposit);
    document.getElementById('coSumRemaining').textContent = StayDirect.formatCurrency(remaining);
    document.getElementById('coSumRefund').textContent = StayDirect.formatCurrency(depositRefund);
    document.getElementById('coPaymentAmount').value = remaining;
}

document.getElementById('addChargeRowBtn').addEventListener('click', () => {
    const row = document.createElement('div');
    row.className = 'row g-2 align-items-center co-charge-row';
    row.innerHTML = `
        <div class="col-5"><input type="text" class="form-control form-control-sm co-desc" placeholder="Deskripsi (mis. Minibar)" required></div>
        <div class="col-2"><input type="number" class="form-control form-control-sm co-qty" value="1" min="1" required></div>
        <div class="col-4"><input type="number" class="form-control form-control-sm co-price" value="0" min="0" required></div>
        <div class="col-1 text-end"><button type="button" class="btn btn-sm btn-outline-danger" onclick="this.closest('.co-charge-row').remove(); recalculateCheckOutModal();">&times;</button></div>
    `;
    row.querySelectorAll('input').forEach(inp => inp.addEventListener('input', recalculateCheckOutModal));
    document.getElementById('additionalChargesList').appendChild(row);
});

['coLateFee', 'coUseDeposit'].forEach(id => {
    document.getElementById(id).addEventListener('input', recalculateCheckOutModal);
    document.getElementById(id).addEventListener('change', recalculateCheckOutModal);
});

document.getElementById('checkOutForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('coBookingId').value;
    const btn = document.getElementById('confirmCheckOutBtn');
    StayDirect.setBtnLoading(btn, true, 'Memproses...');

    const charges = [];
    document.querySelectorAll('.co-charge-row').forEach(row => {
        const desc = row.querySelector('.co-desc').value.trim();
        if (desc) {
            charges.push({
                description: desc,
                category: 'other',
                quantity: Number(row.querySelector('.co-qty').value || 1),
                unit_price: Number(row.querySelector('.co-price').value || 0),
            });
        }
    });

    try {
        await StayDirect.api(`/bookings/${id}/check-out`, {
            method: 'POST',
            body: JSON.stringify({
                additional_charges: charges,
                late_checkout_fee: Number(document.getElementById('coLateFee').value || 0),
                use_deposit: document.getElementById('coUseDeposit').checked,
                payment_amount: Number(document.getElementById('coPaymentAmount').value || 0),
                payment_method: document.getElementById('coPaymentMethod').value,
                idempotency_key: `co-${id}-${Date.now()}`,
            }),
        });
        bootstrap.Offcanvas.getInstance(document.getElementById('checkOutModal')).hide();
        StayDirect.toast('Check-out berhasil! Kamar kini berstatus Cleaning & Invoice diterbitkan.');
        loadCheckOutData();
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    } finally {
        StayDirect.setBtnLoading(btn, false);
    }
});

document.addEventListener('DOMContentLoaded', loadCheckOutData);
</script>
@endpush
