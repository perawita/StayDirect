@extends('admin.layouts.app')

@section('title', 'Data Tamu')
@section('page-title', 'Data Tamu')
@section('breadcrumb')
    <li class="breadcrumb-item active">Data Tamu</li>
@endsection

@section('content')
<div class="card sd-card mb-4">
    <div class="card-body d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div class="d-flex gap-2">
            <input type="search" id="guestSearch" class="form-control form-control-sm" placeholder="Cari nama / HP / identitas...">
            <button id="guestSearchBtn" class="btn btn-sm btn-outline-primary">Cari</button>
        </div>
        <button class="btn btn-sm btn-primary" onclick="openAddGuestModal()"><i class="bi bi-person-plus me-1"></i>Tambah Tamu</button>
    </div>
</div>

<div class="card sd-card">
    <div class="table-responsive">
        <table class="table table-hover align-middle sd-table mb-0">
            <thead><tr><th>No</th><th>Nama Tamu</th><th>Kontak</th><th>Identitas</th><th>Kebangsaan</th><th class="text-end">Aksi</th></tr></thead>
            <tbody id="guestsTableBody"></tbody>
        </table>
    </div>
    <div class="card-footer bg-transparent border-0 py-3 d-flex justify-content-between align-items-center">
        <small class="text-body-secondary" id="guestsMeta">-</small>
        <div id="guestsPagination"></div>
    </div>
</div>

<!-- Side Drawer Tambah/Edit Tamu -->
<div class="offcanvas offcanvas-end sd-side-drawer" tabindex="-1" id="guestModal" aria-hidden="true">
    <form id="guestForm" class="d-flex flex-column h-100">
        <div class="offcanvas-header d-flex align-items-center justify-content-between gap-2">
            <h5 class="offcanvas-title fw-bold mb-0" id="guestModalTitle">Tambah Tamu</h5>
            <div class="d-flex align-items-center gap-2 ms-auto">
                <button type="button" class="btn btn-sm btn-outline-secondary d-none d-sm-inline-flex align-items-center gap-1" onclick="sdToggleDrawerSize(this)" title="Perbesar / Perkecil Drawer">
                    <i class="bi bi-arrows-angle-expand"></i><span>Perbesar</span>
                </button>
                <button type="button" class="btn-close m-0" data-bs-dismiss="offcanvas" aria-label="Tutup"></button>
            </div>
        </div>
        <div class="offcanvas-body flex-grow-1 overflow-auto">
            <input type="hidden" id="gId">
            <div class="row g-3">
                <div class="col-12"><label class="form-label small fw-semibold">Nama Lengkap</label><input type="text" id="gName" class="form-control" required></div>
                <div class="col-md-6"><label class="form-label small fw-semibold">No. HP</label><input type="text" id="gPhone" class="form-control" required></div>
                <div class="col-md-6"><label class="form-label small fw-semibold">Email</label><input type="email" id="gEmail" class="form-control"></div>
                <div class="col-md-5"><label class="form-label small fw-semibold">Tipe Identitas</label>
                    <select id="gIdType" class="form-select"><option value="">-</option><option value="ktp">KTP</option><option value="passport">Passport</option><option value="sim">SIM</option><option value="kitas">KITAS</option></select>
                </div>
                <div class="col-md-7"><label class="form-label small fw-semibold">No. Identitas</label><input type="text" id="gIdNum" class="form-control"></div>
                <div class="col-12"><label class="form-label small fw-semibold">Alamat</label><textarea id="gAddress" class="form-control" rows="2"></textarea></div>
            </div>
        </div>
        <div class="sd-drawer-footer d-flex justify-content-end gap-2">
            <button type="button" class="btn btn-light" data-bs-dismiss="offcanvas">Batal</button>
            <button type="submit" id="saveGuestBtn" class="btn btn-primary">Simpan</button>
        </div>
    </form>
</div>

<!-- Modal Riwayat Tamu -->
<div class="modal fade" id="guestHistoryModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg rounded-4">
            <div class="modal-header border-0">
                <h5 class="modal-title fw-bold" id="guestHistoryTitle">Riwayat Tamu</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body" id="guestHistoryBody"></div>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
async function loadGuests(page = 1) {
    const tbody = document.getElementById('guestsTableBody');
    tbody.innerHTML = StayDirect.skeletonRows(6, 5);
    const params = new URLSearchParams({ page, per_page: 12 });
    const search = document.getElementById('guestSearch').value.trim();
    if (search) params.set('search', search);

    try {
        const res = await StayDirect.api(`/guests?${params.toString()}`);
        const { items, meta } = res.data;
        document.getElementById('guestsMeta').textContent = `Total ${meta.total} tamu`;

        if (!items.length) {
            tbody.innerHTML = StayDirect.emptyStateRow(6, 'Tidak ada data tamu.');
            return;
        }

        const offset = (meta.current_page - 1) * meta.per_page;
        tbody.innerHTML = items.map((g, idx) => `<tr>
            <td>${offset + idx + 1}</td>
            <td class="fw-semibold">${StayDirect.escapeHtml(g.name)}</td>
            <td><div>${StayDirect.escapeHtml(g.phone)}</div><small class="text-body-secondary">${StayDirect.escapeHtml(g.email || '-')}</small></td>
            <td><small class="text-uppercase">${StayDirect.escapeHtml(g.identity_type || '-')}</small> ${StayDirect.escapeHtml(g.identity_number || '-')}</td>
            <td>${StayDirect.escapeHtml(g.nationality || '-')}</td>
            <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-light border" onclick="viewGuestHistory(${g.id}, '${StayDirect.escapeHtml(g.name)}')" title="Riwayat"><i class="bi bi-clock-history"></i></button>
                <button class="btn btn-sm btn-light border" onclick='openEditGuestModal(${JSON.stringify(g)})' title="Edit"><i class="bi bi-pencil"></i></button>
            </td>
        </tr>`).join('');
        StayDirect.renderPagination(document.getElementById('guestsPagination'), meta, loadGuests);
    } catch (err) {
        tbody.innerHTML = StayDirect.errorStateRow(6, err.message);
    }
}

function openAddGuestModal() {
    document.getElementById('guestModalTitle').textContent = 'Tambah Tamu';
    document.getElementById('gId').value = '';
    document.getElementById('guestForm').reset();
    bootstrap.Offcanvas.getOrCreateInstance(document.getElementById('guestModal')).show();
}

function openEditGuestModal(g) {
    document.getElementById('guestModalTitle').textContent = `Edit Tamu: ${g.name}`;
    document.getElementById('gId').value = g.id;
    document.getElementById('gName').value = g.name || '';
    document.getElementById('gPhone').value = g.phone || '';
    document.getElementById('gEmail').value = g.email || '';
    document.getElementById('gIdType').value = g.identity_type || '';
    document.getElementById('gIdNum').value = g.identity_number || '';
    document.getElementById('gAddress').value = g.address || '';
    bootstrap.Offcanvas.getOrCreateInstance(document.getElementById('guestModal')).show();
}

async function viewGuestHistory(id, name) {
    document.getElementById('guestHistoryTitle').textContent = `Riwayat Booking: ${name}`;
    const body = document.getElementById('guestHistoryBody');
    body.innerHTML = '<div class="text-center py-4"><span class="spinner-border spinner-border-sm"></span> Memuat...</div>';
    bootstrap.Modal.getOrCreateInstance(document.getElementById('guestHistoryModal')).show();

    try {
        const res = await StayDirect.api(`/guests/${id}/bookings`);
        const bookings = res.data.bookings || [];
        body.innerHTML = bookings.length
            ? `<div class="table-responsive"><table class="table table-sm align-middle">
                <thead><tr><th>Kode</th><th>Kamar</th><th>Tanggal</th><th>Total</th><th>Status</th></tr></thead>
                <tbody>${bookings.map(b => `<tr>
                    <td><a href="/admin/bookings/${b.id}">${StayDirect.escapeHtml(b.booking_code)}</a></td>
                    <td>${StayDirect.escapeHtml(b.room?.room_number)}</td>
                    <td class="small">${StayDirect.formatDate(b.check_in_date)} - ${StayDirect.formatDate(b.check_out_date)}</td>
                    <td>${StayDirect.formatCurrency(b.total_amount)}</td>
                    <td>${StayDirect.bookingStatusBadge(b.booking_status)}</td>
                </tr>`).join('')}</tbody>
            </table></div>`
            : '<p class="text-center text-body-secondary mb-0">Belum ada riwayat booking.</p>';
    } catch (err) {
        body.innerHTML = `<div class="alert alert-danger">${StayDirect.escapeHtml(err.message)}</div>`;
    }
}

document.getElementById('guestForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('gId').value;
    const btn = document.getElementById('saveGuestBtn');
    StayDirect.setBtnLoading(btn, true);

    try {
        await StayDirect.api(id ? `/guests/${id}` : '/guests', {
            method: id ? 'PUT' : 'POST',
            body: JSON.stringify({
                name: document.getElementById('gName').value.trim(),
                phone: document.getElementById('gPhone').value.trim(),
                email: document.getElementById('gEmail').value.trim() || null,
                identity_type: document.getElementById('gIdType').value || null,
                identity_number: document.getElementById('gIdNum').value.trim() || null,
                address: document.getElementById('gAddress').value.trim() || null,
            }),
        });
        bootstrap.Offcanvas.getInstance(document.getElementById('guestModal')).hide();
        StayDirect.toast('Data tamu berhasil disimpan.');
        loadGuests();
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    } finally {
        StayDirect.setBtnLoading(btn, false);
    }
});

document.getElementById('guestSearchBtn').addEventListener('click', () => loadGuests(1));
document.addEventListener('DOMContentLoaded', () => loadGuests(1));
</script>
@endpush
