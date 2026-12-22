@extends('admin.layouts.app')

@section('title', 'Kalender & Sync OTA')
@section('page_title', 'Kalender & Sinkronisasi OTA (iCal + Web Booking)')

@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
    <div>
        <h4 class="fw-bold mb-1">Sinkronisasi Kalender OTA &amp; Web</h4>
        <p class="text-body-secondary small mb-0">Hubungkan kalender Airbnb, Booking.com, dan reservasi langsung dari website untuk mencegah double booking.</p>
    </div>
    <div class="d-flex flex-wrap gap-2">
        <button type="button" class="btn btn-outline-primary btn-sm" id="syncAllBtn" onclick="syncAllFeeds()">
            <i class="bi bi-arrow-repeat me-1"></i>Sync Semua OTA
        </button>
        <button type="button" class="btn btn-outline-secondary btn-sm" onclick="openBlockDrawer()">
            <i class="bi bi-calendar-x me-1"></i>Blokir Tanggal
        </button>
        <button type="button" class="btn btn-primary btn-sm" onclick="openAddFeedDrawer()">
            <i class="bi bi-plus-lg me-1"></i>Tambah Feed OTA
        </button>
    </div>
</div>

<div class="row g-4 mb-4">
    <!-- Export iCal URLs (List) -->
    <div class="col-lg-5">
        <div class="card sd-card h-100">
            <div class="card-header bg-transparent border-0 pt-3 pb-2">
                <h6 class="fw-bold mb-0"><i class="bi bi-box-arrow-up-right text-primary me-2"></i>Export Kalender StayDirect (.ics)</h6>
                <small class="text-body-secondary">Salin URL ini ke menu Import Calendar di Airbnb / Booking.com.</small>
            </div>
            <div class="card-body p-0">
                <div id="exportUrlsList" class="list-group list-group-flush"></div>
            </div>
        </div>
    </div>

    <!-- Connected OTA Feeds (List) -->
    <div class="col-lg-7">
        <div class="card sd-card h-100">
            <div class="card-header bg-transparent border-0 pt-3 pb-2">
                <h6 class="fw-bold mb-0"><i class="bi bi-link-45deg text-primary me-2"></i>Feed Kalender OTA Terhubung</h6>
                <small class="text-body-secondary">Impor jadwal dari OTA eksternal dan deteksi bentrok tanggal.</small>
            </div>
            <div class="card-body p-0">
                <div id="otaFeedsList" class="list-group list-group-flush"></div>
            </div>
        </div>
    </div>
</div>

<!-- Calendar Blocks Table (Web Booking + OTA + Manual) -->
<div class="card sd-card mb-4">
    <div class="card-header bg-transparent border-0 pt-3 pb-2 d-flex justify-content-between align-items-center">
        <div>
            <h6 class="fw-bold mb-0">Daftar Blokir Tanggal (Web Booking &amp; OTA)</h6>
            <small class="text-body-secondary">Setiap reservasi dari website maupun OTA otomatis memblokir tanggal pada kalender bersama.</small>
        </div>
    </div>
    <div class="card-body p-0">
        <div class="table-responsive">
            <table class="table sd-table align-middle mb-0">
                <thead>
                    <tr>
                        <th class="ps-4">Kamar</th>
                        <th>Sumber</th>
                        <th>Rentang Tanggal</th>
                        <th>Keterangan</th>
                        <th>Status</th>
                        <th class="text-end pe-4">Aksi</th>
                    </tr>
                </thead>
                <tbody id="calendarBlocksBody"></tbody>
            </table>
        </div>
    </div>
</div>

<!-- Sync Logs Table -->
<div class="card sd-card">
    <div class="card-header bg-transparent border-0 pt-3 pb-2">
        <h6 class="fw-bold mb-0">Riwayat Log Sinkronisasi</h6>
    </div>
    <div class="card-body p-0">
        <div class="table-responsive">
            <table class="table sd-table align-middle mb-0">
                <thead>
                    <tr>
                        <th class="ps-4">Waktu</th>
                        <th>Platform</th>
                        <th>Kamar</th>
                        <th>Event</th>
                        <th>Status</th>
                        <th class="pe-4">Pesan</th>
                    </tr>
                </thead>
                <tbody id="syncLogsBody"></tbody>
            </table>
        </div>
    </div>
</div>

<!-- Side Drawer: Tambah / Edit Feed OTA -->
<div class="offcanvas offcanvas-end sd-side-drawer" tabindex="-1" id="otaFeedDrawer" aria-hidden="true">
    <form id="otaFeedForm" class="d-flex flex-column h-100">
        <div class="offcanvas-header d-flex align-items-center justify-content-between gap-2">
            <h5 class="offcanvas-title fw-bold mb-0" id="otaFeedDrawerTitle">Tambah Feed OTA</h5>
            <div class="d-flex align-items-center gap-2 ms-auto">
                <button type="button" class="btn btn-sm btn-outline-secondary d-none d-sm-inline-flex align-items-center gap-1" onclick="sdToggleDrawerSize(this)">
                    <i class="bi bi-arrows-angle-expand"></i><span>Perbesar</span>
                </button>
                <button type="button" class="btn-close m-0" data-bs-dismiss="offcanvas" aria-label="Tutup"></button>
            </div>
        </div>
        <div class="offcanvas-body flex-grow-1 overflow-auto">
            <input type="hidden" id="feedId">
            <div class="row g-3">
                <div class="col-12">
                    <label class="form-label small fw-semibold">Pilih Kamar</label>
                    <select id="feedRoomId" class="form-select" required></select>
                </div>
                <div class="col-md-6">
                    <label class="form-label small fw-semibold">Platform OTA</label>
                    <select id="feedPlatform" class="form-select">
                        <option value="airbnb">Airbnb</option>
                        <option value="booking_com">Booking.com</option>
                        <option value="other_ical">iCal Lainnya</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label class="form-label small fw-semibold">Nama Label</label>
                    <input type="text" id="feedName" class="form-control" placeholder="Contoh: Airbnb Room 101" required>
                </div>
                <div class="col-12">
                    <label class="form-label small fw-semibold">URL Kalender iCal (.ics)</label>
                    <input type="url" id="feedUrl" class="form-control" placeholder="https://www.airbnb.com/calendar/ical/..." required>
                </div>
            </div>
        </div>
        <div class="sd-drawer-footer d-flex justify-content-end gap-2">
            <button type="button" class="btn btn-light" data-bs-dismiss="offcanvas">Batal</button>
            <button type="submit" id="saveFeedBtn" class="btn btn-primary">Simpan Feed</button>
        </div>
    </form>
</div>

<!-- Side Drawer: Blokir Tanggal Manual -->
<div class="offcanvas offcanvas-end sd-side-drawer" tabindex="-1" id="blockDateDrawer" aria-hidden="true">
    <form id="blockDateForm" class="d-flex flex-column h-100">
        <div class="offcanvas-header d-flex align-items-center justify-content-between gap-2">
            <h5 class="offcanvas-title fw-bold mb-0">Blokir Tanggal Manual</h5>
            <div class="d-flex align-items-center gap-2 ms-auto">
                <button type="button" class="btn btn-sm btn-outline-secondary d-none d-sm-inline-flex align-items-center gap-1" onclick="sdToggleDrawerSize(this)">
                    <i class="bi bi-arrows-angle-expand"></i><span>Perbesar</span>
                </button>
                <button type="button" class="btn-close m-0" data-bs-dismiss="offcanvas" aria-label="Tutup"></button>
            </div>
        </div>
        <div class="offcanvas-body flex-grow-1 overflow-auto">
            <div class="row g-3">
                <div class="col-12">
                    <label class="form-label small fw-semibold">Kamar</label>
                    <select id="blockRoomId" class="form-select" required></select>
                </div>
                <div class="col-md-6">
                    <label class="form-label small fw-semibold">Tanggal Mulai</label>
                    <input type="date" id="blockStartDate" class="form-control" required>
                </div>
                <div class="col-md-6">
                    <label class="form-label small fw-semibold">Tanggal Selesai</label>
                    <input type="date" id="blockEndDate" class="form-control" required>
                </div>
                <div class="col-12">
                    <label class="form-label small fw-semibold">Keterangan</label>
                    <input type="text" id="blockSummary" class="form-control" placeholder="Contoh: Maintenance AC / Tamu Offline" required>
                </div>
            </div>
        </div>
        <div class="sd-drawer-footer d-flex justify-content-end gap-2">
            <button type="button" class="btn btn-light" data-bs-dismiss="offcanvas">Batal</button>
            <button type="submit" id="saveBlockBtn" class="btn btn-primary">Simpan Blokir</button>
        </div>
    </form>
</div>
@endsection

@push('scripts')
<script>
let roomsCache = [];

async function loadCalendarSync() {
    try {
        const res = await StayDirect.api('/calendar-sync/overview');
        const { feeds, blocks, logs, export_urls, rooms } = res.data;
        roomsCache = rooms || [];

        // Populate Room Selects
        ['feedRoomId', 'blockRoomId'].forEach((id) => {
            const sel = document.getElementById(id);
            sel.innerHTML = '';
            roomsCache.forEach((r) => {
                const label = `Kamar ${r.room_number} (${r.room_type?.name || 'Unit'})`;
                sel.add(new Option(label, r.id));
            });
        });

        // Render Export URLs
        const exportEl = document.getElementById('exportUrlsList');
        exportEl.innerHTML = export_urls.map((item) => `
            <div class="list-group-item d-flex justify-content-between align-items-center gap-2 py-3 px-4">
                <div class="min-w-0">
                    <div class="fw-semibold small">Kamar ${StayDirect.escapeHtml(item.room_number)} — ${StayDirect.escapeHtml(item.room_type)}</div>
                    <div class="text-body-secondary text-truncate font-monospace" style="font-size:0.75rem">${StayDirect.escapeHtml(item.export_url)}</div>
                </div>
                <button type="button" class="btn btn-sm btn-light border flex-shrink-0" onclick="copyIcsUrl('${StayDirect.escapeHtml(item.export_url)}')">
                    <i class="bi bi-clipboard"></i>
                </button>
            </div>
        `).join('');

        // Render OTA Feeds
        const feedsEl = document.getElementById('otaFeedsList');
        if (!feeds.length) {
            feedsEl.innerHTML = '<div class="p-4 text-center text-body-secondary small">Belum ada feed OTA terhubung. Klik "Tambah Feed OTA" untuk memulai.</div>';
        } else {
            feedsEl.innerHTML = feeds.map((f) => {
                const badge = f.last_status === 'synced'
                    ? 'bg-success-subtle text-success'
                    : f.last_status === 'conflict'
                        ? 'bg-warning-subtle text-warning'
                        : f.last_status === 'error'
                            ? 'bg-danger-subtle text-danger'
                            : 'bg-secondary-subtle text-secondary';
                return `
                    <div class="list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2 py-3 px-4">
                        <div class="min-w-0">
                            <div class="d-flex align-items-center gap-2">
                                <span class="badge ${badge}">${StayDirect.escapeHtml(f.last_status)}</span>
                                <strong class="small">${StayDirect.escapeHtml(f.name)}</strong>
                                <span class="text-body-secondary small">• Kamar ${StayDirect.escapeHtml(f.room?.room_number || '-')}</span>
                            </div>
                            <div class="text-body-secondary text-truncate font-monospace mt-1" style="font-size:0.75rem;max-width:380px">${StayDirect.escapeHtml(f.ical_url)}</div>
                            ${f.last_message ? `<div class="small text-body-secondary mt-1">${StayDirect.escapeHtml(f.last_message)}</div>` : ''}
                        </div>
                        <div class="d-flex gap-1">
                            <button class="btn btn-sm btn-outline-primary" onclick="syncSingleFeed(${f.id})" title="Sync Sekarang"><i class="bi bi-arrow-repeat"></i></button>
                            <button class="btn btn-sm btn-light border" onclick='openEditFeedDrawer(${JSON.stringify(f)})' title="Edit"><i class="bi bi-pencil"></i></button>
                            <button class="btn btn-sm btn-outline-danger" onclick="deleteFeed(${f.id})" title="Hapus"><i class="bi bi-trash"></i></button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // Render Calendar Blocks
        const blocksEl = document.getElementById('calendarBlocksBody');
        if (!blocks.length) {
            blocksEl.innerHTML = StayDirect.emptyStateRow(6, 'Belum ada blokir tanggal dari web booking maupun OTA.');
        } else {
            blocksEl.innerHTML = blocks.map((b) => `
                <tr>
                    <td class="ps-4 fw-semibold">Kamar ${StayDirect.escapeHtml(b.room?.room_number || '-')}</td>
                    <td><span class="badge bg-primary-subtle text-primary">${StayDirect.escapeHtml(b.source)}</span></td>
                    <td class="small">${StayDirect.formatDate(b.start_date)} &rarr; ${StayDirect.formatDate(b.end_date)}</td>
                    <td class="small">${StayDirect.escapeHtml(b.summary)}</td>
                    <td>${b.has_conflict ? '<span class="badge bg-danger-subtle text-danger">Konflik</span>' : '<span class="badge bg-success-subtle text-success">Aman</span>'}</td>
                    <td class="text-end pe-4">
                        ${b.booking_id ? '<span class="text-body-secondary small">Terikat Booking</span>' : `<button class="btn btn-sm btn-outline-danger" onclick="deleteBlock(${b.id})"><i class="bi bi-trash"></i></button>`}
                    </td>
                </tr>
            `).join('');
        }

        // Render Sync Logs
        const logsEl = document.getElementById('syncLogsBody');
        if (!logs.length) {
            logsEl.innerHTML = StayDirect.emptyStateRow(6, 'Belum ada riwayat sinkronisasi.');
        } else {
            logsEl.innerHTML = logs.map((l) => `
                <tr>
                    <td class="ps-4 small text-body-secondary">${StayDirect.formatDateTime(l.created_at)}</td>
                    <td class="small fw-semibold">${StayDirect.escapeHtml(l.platform)}</td>
                    <td class="small">Kamar ${StayDirect.escapeHtml(l.room?.room_number || '-')}</td>
                    <td class="small">${l.events_imported}</td>
                    <td><span class="badge ${l.status === 'success' ? 'bg-success-subtle text-success' : l.status === 'conflict' ? 'bg-warning-subtle text-warning' : 'bg-danger-subtle text-danger'}">${StayDirect.escapeHtml(l.status)}</span></td>
                    <td class="small pe-4">${StayDirect.escapeHtml(l.message)}</td>
                </tr>
            `).join('');
        }
    } catch (err) {
        StayDirect.toast(err.message || 'Gagal memuat data kalender.', 'danger');
    }
}

function copyIcsUrl(url) {
    navigator.clipboard?.writeText(url);
    StayDirect.toast('URL iCal berhasil disalin.', 'success');
}

function openAddFeedDrawer() {
    document.getElementById('otaFeedForm').reset();
    document.getElementById('feedId').value = '';
    document.getElementById('otaFeedDrawerTitle').textContent = 'Tambah Feed OTA';
    bootstrap.Offcanvas.getOrCreateInstance(document.getElementById('otaFeedDrawer')).show();
}

function openEditFeedDrawer(f) {
    document.getElementById('feedId').value = f.id;
    document.getElementById('feedRoomId').value = f.room_id;
    document.getElementById('feedPlatform').value = f.platform;
    document.getElementById('feedName').value = f.name;
    document.getElementById('feedUrl').value = f.ical_url;
    document.getElementById('otaFeedDrawerTitle').textContent = `Edit Feed: ${f.name}`;
    bootstrap.Offcanvas.getOrCreateInstance(document.getElementById('otaFeedDrawer')).show();
}

function openBlockDrawer() {
    document.getElementById('blockDateForm').reset();
    bootstrap.Offcanvas.getOrCreateInstance(document.getElementById('blockDateDrawer')).show();
}

document.getElementById('otaFeedForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('feedId').value;
    const btn = document.getElementById('saveFeedBtn');
    StayDirect.setBtnLoading(btn, true);
    try {
        await StayDirect.api(id ? `/calendar-sync/feeds/${id}` : '/calendar-sync/feeds', {
            method: id ? 'PUT' : 'POST',
            body: {
                room_id: Number(document.getElementById('feedRoomId').value),
                platform: document.getElementById('feedPlatform').value,
                name: document.getElementById('feedName').value,
                ical_url: document.getElementById('feedUrl').value,
            },
        });
        bootstrap.Offcanvas.getInstance(document.getElementById('otaFeedDrawer')).hide();
        StayDirect.toast('Feed OTA berhasil disimpan.', 'success');
        loadCalendarSync();
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    } finally {
        StayDirect.setBtnLoading(btn, false);
    }
});

document.getElementById('blockDateForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('saveBlockBtn');
    StayDirect.setBtnLoading(btn, true);
    try {
        await StayDirect.api('/calendar-sync/blocks', {
            method: 'POST',
            body: {
                room_id: Number(document.getElementById('blockRoomId').value),
                start_date: document.getElementById('blockStartDate').value,
                end_date: document.getElementById('blockEndDate').value,
                summary: document.getElementById('blockSummary').value,
            },
        });
        bootstrap.Offcanvas.getInstance(document.getElementById('blockDateDrawer')).hide();
        StayDirect.toast('Blokir tanggal berhasil ditambahkan.', 'success');
        loadCalendarSync();
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    } finally {
        StayDirect.setBtnLoading(btn, false);
    }
});

async function syncSingleFeed(id) {
    try {
        await StayDirect.api(`/calendar-sync/feeds/${id}/sync`, { method: 'POST' });
        StayDirect.toast('Sinkronisasi feed selesai.', 'success');
        loadCalendarSync();
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    }
}

async function syncAllFeeds() {
    const btn = document.getElementById('syncAllBtn');
    StayDirect.setBtnLoading(btn, true);
    try {
        const res = await StayDirect.api('/calendar-sync/sync-all', { method: 'POST' });
        StayDirect.toast(res.message || 'Semua kalender OTA disinkronkan.', 'success');
        loadCalendarSync();
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    } finally {
        StayDirect.setBtnLoading(btn, false);
    }
}

async function deleteFeed(id) {
    const ok = await StayDirect.confirmModal({ title: 'Hapus Feed OTA', message: 'Yakin ingin menghapus koneksi feed OTA ini?' });
    if (!ok) return;
    await StayDirect.api(`/calendar-sync/feeds/${id}`, { method: 'DELETE' });
    StayDirect.toast('Feed OTA dihapus.', 'success');
    loadCalendarSync();
}

async function deleteBlock(id) {
    const ok = await StayDirect.confirmModal({ title: 'Hapus Blokir Tanggal', message: 'Yakin ingin membuka kembali blokir tanggal ini?' });
    if (!ok) return;
    await StayDirect.api(`/calendar-sync/blocks/${id}`, { method: 'DELETE' });
    StayDirect.toast('Blokir tanggal dihapus.', 'success');
    loadCalendarSync();
}

loadCalendarSync();
</script>
@endpush
