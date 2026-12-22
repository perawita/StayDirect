@extends('admin.layouts.app')

@section('title', 'Manajemen Kamar')
@section('page-title', 'Manajemen Kamar')
@section('breadcrumb')
    <li class="breadcrumb-item active">Data Kamar</li>
@endsection

@section('content')
<div class="card sd-card mb-4">
    <div class="card-body">
        <div class="row g-2 align-items-end">
            <div class="col-md-3">
                <label class="form-label small fw-semibold">Cari Nomor Kamar</label>
                <input type="search" id="roomFilterSearch" class="form-control form-control-sm" placeholder="Contoh: 101">
            </div>
            <div class="col-md-2">
                <label class="form-label small fw-semibold">Status</label>
                <select id="roomFilterStatus" class="form-select form-select-sm">
                    <option value="">Semua Status</option>
                    <option value="available">Available</option>
                    <option value="occupied">Occupied</option>
                    <option value="cleaning">Cleaning</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="inactive">Inactive</option>
                </select>
            </div>
            <div class="col-md-2">
                <label class="form-label small fw-semibold">Tipe Kamar</label>
                <select id="roomFilterType" class="form-select form-select-sm">
                    <option value="">Semua Tipe</option>
                </select>
            </div>
            <div class="col-md-5 d-flex gap-2 justify-content-md-end">
                <button id="roomFilterBtn" class="btn btn-sm btn-outline-primary"><i class="bi bi-funnel me-1"></i>Filter</button>
                <div class="btn-group btn-group-sm" role="group">
                    <button type="button" class="btn btn-outline-secondary active" id="viewGridBtn"><i class="bi bi-grid"></i></button>
                    <button type="button" class="btn btn-outline-secondary" id="viewTableBtn"><i class="bi bi-table"></i></button>
                </div>
                <button class="btn btn-sm btn-primary" onclick="openAddRoomModal()"><i class="bi bi-plus-lg me-1"></i>Tambah Kamar</button>
            </div>
        </div>
    </div>
</div>

<!-- Grid View -->
<div id="roomsGridView" class="row g-3 mb-4"></div>

<!-- Table View -->
<div id="roomsTableView" class="card sd-card d-none mb-4">
    <div class="table-responsive">
        <table class="table table-hover align-middle sd-table mb-0">
            <thead><tr><th>No Kamar</th><th>Tipe</th><th>Lantai</th><th>Kapasitas</th><th>Harga/Malam</th><th>Status</th><th class="text-end">Aksi</th></tr></thead>
            <tbody id="roomsTableBody"></tbody>
        </table>
    </div>
</div>

<!-- Side Drawer Tambah/Edit Kamar -->
<div class="offcanvas offcanvas-end sd-side-drawer" tabindex="-1" id="roomModal" aria-hidden="true">
    <form id="roomForm" class="d-flex flex-column h-100">
        <div class="offcanvas-header d-flex align-items-center justify-content-between gap-2">
            <h5 class="offcanvas-title fw-bold mb-0" id="roomModalTitle">Tambah Kamar</h5>
            <div class="d-flex align-items-center gap-2 ms-auto">
                <button type="button" class="btn btn-sm btn-outline-secondary d-none d-sm-inline-flex align-items-center gap-1" onclick="sdToggleDrawerSize(this)" title="Perbesar / Perkecil Drawer">
                    <i class="bi bi-arrows-angle-expand"></i><span>Perbesar</span>
                </button>
                <button type="button" class="btn-close m-0" data-bs-dismiss="offcanvas" aria-label="Tutup"></button>
            </div>
        </div>
        <div class="offcanvas-body flex-grow-1 overflow-auto">
            <input type="hidden" id="rmId">
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label small fw-semibold">Tipe Kamar</label>
                    <select id="rmTypeId" class="form-select" required></select>
                </div>
                <div class="col-md-6">
                    <label class="form-label small fw-semibold">Nomor Kamar</label>
                    <input type="text" id="rmNumber" class="form-control" required>
                </div>
                <div class="col-md-4">
                    <label class="form-label small fw-semibold">Lantai</label>
                    <input type="number" id="rmFloor" class="form-control" value="1" min="1" required>
                </div>
                <div class="col-md-4">
                    <label class="form-label small fw-semibold">Kapasitas</label>
                    <input type="number" id="rmCapacity" class="form-control" value="2" min="1" required>
                </div>
                <div class="col-md-4">
                    <label class="form-label small fw-semibold">Harga/Malam</label>
                    <input type="number" id="rmPrice" class="form-control" min="0" required>
                </div>
                <div class="col-12">
                    <label class="form-label small fw-semibold">Status Kamar</label>
                    <select id="rmStatus" class="form-select">
                        <option value="available">Available</option>
                        <option value="occupied">Occupied</option>
                        <option value="cleaning">Cleaning</option>
                        <option value="maintenance">Maintenance</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>
                <div class="col-12">
                    <label class="form-label small fw-semibold">Deskripsi</label>
                    <textarea id="rmDesc" class="form-control" rows="2"></textarea>
                </div>
            </div>
        </div>
        <div class="sd-drawer-footer d-flex justify-content-end gap-2">
            <button type="button" class="btn btn-light" data-bs-dismiss="offcanvas">Batal</button>
            <button type="submit" id="saveRoomBtn" class="btn btn-primary">Simpan</button>
        </div>
    </form>
</div>
@endsection

@push('scripts')
<script>
let roomTypesCache = [];

async function loadRoomTypes() {
    const res = await StayDirect.api('/room-types?per_page=100');
    roomTypesCache = res.data.items || [];
    const filterSel = document.getElementById('roomFilterType');
    const modalSel = document.getElementById('rmTypeId');
    roomTypesCache.forEach(t => {
        filterSel.add(new Option(t.name, t.id));
        modalSel.add(new Option(t.name, t.id));
    });
}

async function loadRooms() {
    const params = new URLSearchParams({ per_page: 50 });
    const search = document.getElementById('roomFilterSearch').value.trim();
    const status = document.getElementById('roomFilterStatus').value;
    const type = document.getElementById('roomFilterType').value;
    if (search) params.set('search', search);
    if (status) params.set('room_status', status);
    if (type) params.set('room_type_id', type);

    const grid = document.getElementById('roomsGridView');
    const tbody = document.getElementById('roomsTableBody');
    tbody.innerHTML = StayDirect.skeletonRows(7, 5);

    try {
        const res = await StayDirect.api(`/rooms?${params.toString()}`);
        const items = res.data.items || [];

        if (!items.length) {
            grid.innerHTML = '<div class="col-12 text-center py-5 text-body-secondary">Tidak ada data kamar.</div>';
            tbody.innerHTML = StayDirect.emptyStateRow(7, 'Tidak ada data kamar.');
            return;
        }

        grid.innerHTML = items.map(r => `
            <div class="col-sm-6 col-lg-4 col-xl-3">
                <div class="card sd-card h-100">
                    <div class="card-body d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <div>
                                <h5 class="fw-bold mb-0">Kamar ${StayDirect.escapeHtml(r.room_number)}</h5>
                                <small class="text-body-secondary">${StayDirect.escapeHtml(r.room_type?.name || '-')}</small>
                            </div>
                            ${StayDirect.roomStatusBadge(r.room_status)}
                        </div>
                        <div class="small text-body-secondary mb-3">
                            <div><i class="bi bi-layers me-1"></i>Lantai ${r.floor} &bull; <i class="bi bi-people me-1"></i>${r.capacity} Tamu</div>
                            <div class="fw-bold text-primary mt-1">${StayDirect.formatCurrency(r.price_per_night)} / malam</div>
                        </div>
                        <div class="mt-auto d-flex gap-2">
                            <select class="form-select form-select-sm" onchange="quickUpdateRoomStatus(${r.id}, this.value)">
                                ${['available','occupied','cleaning','maintenance','inactive'].map(s => `<option value="${s}" ${r.room_status===s?'selected':''}>${s}</option>`).join('')}
                            </select>
                            <button class="btn btn-sm btn-light border" onclick='openEditRoomModal(${JSON.stringify(r)})'><i class="bi bi-pencil"></i></button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        tbody.innerHTML = items.map(r => `<tr>
            <td class="fw-bold">${StayDirect.escapeHtml(r.room_number)}</td>
            <td>${StayDirect.escapeHtml(r.room_type?.name || '-')}</td>
            <td>Lantai ${r.floor}</td>
            <td>${r.capacity} Org</td>
            <td class="fw-semibold">${StayDirect.formatCurrency(r.price_per_night)}</td>
            <td>${StayDirect.roomStatusBadge(r.room_status)}</td>
            <td class="text-end"><button class="btn btn-sm btn-light border" onclick='openEditRoomModal(${JSON.stringify(r)})'><i class="bi bi-pencil"></i></button></td>
        </tr>`).join('');
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    }
}

async function quickUpdateRoomStatus(id, status) {
    try {
        await StayDirect.api(`/rooms/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ room_status: status }),
        });
        StayDirect.toast('Status kamar diperbarui.');
        loadRooms();
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
        loadRooms();
    }
}

function openAddRoomModal() {
    document.getElementById('roomModalTitle').textContent = 'Tambah Kamar';
    document.getElementById('rmId').value = '';
    document.getElementById('roomForm').reset();
    bootstrap.Offcanvas.getOrCreateInstance(document.getElementById('roomModal')).show();
}

function openEditRoomModal(r) {
    document.getElementById('roomModalTitle').textContent = `Edit Kamar ${r.room_number}`;
    document.getElementById('rmId').value = r.id;
    document.getElementById('rmTypeId').value = r.room_type_id;
    document.getElementById('rmNumber').value = r.room_number;
    document.getElementById('rmFloor').value = r.floor;
    document.getElementById('rmCapacity').value = r.capacity;
    document.getElementById('rmPrice').value = r.price_per_night;
    document.getElementById('rmStatus').value = r.room_status;
    document.getElementById('rmDesc').value = r.description || '';
    bootstrap.Offcanvas.getOrCreateInstance(document.getElementById('roomModal')).show();
}

document.getElementById('roomForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('rmId').value;
    const btn = document.getElementById('saveRoomBtn');
    StayDirect.setBtnLoading(btn, true);

    const payload = {
        room_type_id: Number(document.getElementById('rmTypeId').value),
        room_number: document.getElementById('rmNumber').value.trim(),
        floor: Number(document.getElementById('rmFloor').value),
        capacity: Number(document.getElementById('rmCapacity').value),
        price_per_night: Number(document.getElementById('rmPrice').value),
        room_status: document.getElementById('rmStatus').value,
        description: document.getElementById('rmDesc').value.trim() || null,
    };

    try {
        await StayDirect.api(id ? `/rooms/${id}` : '/rooms', {
            method: id ? 'PUT' : 'POST',
            body: JSON.stringify(payload),
        });
        bootstrap.Offcanvas.getInstance(document.getElementById('roomModal')).hide();
        StayDirect.toast('Data kamar berhasil disimpan.');
        loadRooms();
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    } finally {
        StayDirect.setBtnLoading(btn, false);
    }
});

document.getElementById('viewGridBtn').addEventListener('click', () => {
    document.getElementById('roomsGridView').classList.remove('d-none');
    document.getElementById('roomsTableView').classList.add('d-none');
    document.getElementById('viewGridBtn').classList.add('active');
    document.getElementById('viewTableBtn').classList.remove('active');
});

document.getElementById('viewTableBtn').addEventListener('click', () => {
    document.getElementById('roomsGridView').classList.add('d-none');
    document.getElementById('roomsTableView').classList.remove('d-none');
    document.getElementById('viewTableBtn').classList.add('active');
    document.getElementById('viewGridBtn').classList.remove('active');
});

document.getElementById('roomFilterBtn').addEventListener('click', loadRooms);
document.addEventListener('DOMContentLoaded', async () => {
    await loadRoomTypes();
    await loadRooms();
});
</script>
@endpush
