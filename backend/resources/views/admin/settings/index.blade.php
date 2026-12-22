@extends('admin.layouts.app')

@section('title', 'Pengaturan Profil')
@section('page-title', 'Pengaturan Profil Admin')
@section('breadcrumb')
    <li class="breadcrumb-item active">Pengaturan</li>
@endsection

@section('content')
<div class="row">
    <div class="col-lg-6">
        <form id="profileForm" class="card sd-card">
            <div class="card-body p-4">
                <h6 class="fw-bold mb-3">Profil Akun</h6>
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Nama</label>
                    <input type="text" id="profName" class="form-control" required>
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Email</label>
                    <input type="email" id="profEmail" class="form-control" required>
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-semibold">No. HP</label>
                    <input type="text" id="profPhone" class="form-control">
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Password Baru (Opsional)</label>
                    <input type="password" id="profPassword" class="form-control" placeholder="Kosongkan jika tidak diubah">
                </div>
                <div class="mb-4">
                    <label class="form-label small fw-semibold">Konfirmasi Password Baru</label>
                    <input type="password" id="profPasswordConf" class="form-control">
                </div>
                <button type="submit" id="saveProfBtn" class="btn btn-primary px-4">Simpan Profil</button>
            </div>
        </form>
    </div>
</div>
@endsection

@push('scripts')
<script>
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const res = await StayDirect.api('/me');
        document.getElementById('profName').value = res.data.name || '';
        document.getElementById('profEmail').value = res.data.email || '';
        document.getElementById('profPhone').value = res.data.phone || '';
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    }
});

document.getElementById('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('saveProfBtn');
    StayDirect.setBtnLoading(btn, true);

    const payload = {
        name: document.getElementById('profName').value.trim(),
        email: document.getElementById('profEmail').value.trim(),
        phone: document.getElementById('profPhone').value.trim() || null,
    };
    const pass = document.getElementById('profPassword').value;
    if (pass) {
        payload.password = pass;
        payload.password_confirmation = document.getElementById('profPasswordConf').value;
    }

    try {
        const res = await StayDirect.api('/profile', { method: 'PUT', body: JSON.stringify(payload) });
        StayDirect.setAuth(StayDirect.getToken(), res.data);
        StayDirect.toast('Profil berhasil diperbarui.');
    } catch (err) {
        StayDirect.toast(err.message, 'danger');
    } finally {
        StayDirect.setBtnLoading(btn, false);
    }
});
</script>
@endpush
