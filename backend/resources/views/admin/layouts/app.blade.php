<!DOCTYPE html>
<html lang="id" data-bs-theme="light">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Admin Panel') — StayDirect Hotel</title>
    <link rel="stylesheet" href="{{ asset('assets/vendor/bootstrap/css/bootstrap.min.css') }}">
    <link rel="stylesheet" href="{{ asset('assets/vendor/bootstrap-icons/bootstrap-icons.min.css') }}">
    <link rel="stylesheet" href="{{ asset('assets/admin/css/admin.css') }}">
    @stack('styles')
</head>
<body>
<div class="sd-wrapper">
    @include('admin.layouts.sidebar')

    <div class="sd-main">
        @include('admin.layouts.navbar')

        <main class="container-fluid p-3 p-lg-4 flex-grow-1">
            @yield('content')
        </main>

        @include('admin.layouts.footer')
    </div>
</div>

<!-- Toast Container -->
<div id="sdToastContainer" class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 1090;"></div>

<!-- Reusable Confirm Modal -->
<div class="modal fade" id="sdConfirmModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg rounded-4">
            <div class="modal-header border-0 pb-0">
                <h5 class="modal-title fw-bold" id="sdConfirmTitle">Konfirmasi</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body text-body-secondary" id="sdConfirmMessage">
                Apakah Anda yakin ingin melanjutkan?
            </div>
            <div class="modal-footer border-0 pt-0">
                <button type="button" class="btn btn-light" data-bs-dismiss="modal">Batal</button>
                <button type="button" class="btn btn-danger" id="sdConfirmOkBtn">Ya, Lanjutkan</button>
            </div>
        </div>
    </div>
</div>

<script src="{{ asset('assets/vendor/bootstrap/js/bootstrap.bundle.min.js') }}"></script>
<script src="{{ asset('assets/vendor/chartjs/chart.umd.min.js') }}"></script>
<script src="{{ asset('assets/admin/js/admin-api.js') }}"></script>
<script>
    StayDirect.initTheme();
    if (StayDirect.requireAuth()) {
        const user = StayDirect.getUser();
        if (user) {
            const nameEl = document.getElementById('sdNavbarUserName');
            const roleEl = document.getElementById('sdNavbarUserRole');
            if (nameEl) nameEl.textContent = user.name || 'Admin';
            if (roleEl) roleEl.textContent = (user.role || '').replace('_', ' ').toUpperCase();
        }
    }

    document.getElementById('sdSidebarToggle')?.addEventListener('click', () => {
        const sidebar = document.getElementById('sdSidebar');
        if (window.innerWidth < 992) {
            sidebar.classList.toggle('mobile-open');
        } else {
            sidebar.classList.toggle('collapsed');
        }
    });

    document.getElementById('sdThemeToggle')?.addEventListener('click', () => {
        StayDirect.toggleTheme();
        const icon = document.querySelector('#sdThemeToggle i');
        const isDark = document.documentElement.getAttribute('data-bs-theme') === 'dark';
        if (icon) icon.className = isDark ? 'bi bi-sun-fill' : 'bi bi-moon-stars';
    });

    document.getElementById('sdLogoutBtn')?.addEventListener('click', async () => {
        try {
            await StayDirect.api('/logout', { method: 'POST' });
        } catch (_) {}
        StayDirect.clearAuth();
        window.location.href = '/admin/login';
    });

    window.sdToggleDrawerSize = function (btn) {
        const drawer = btn.closest('.sd-side-drawer');
        if (!drawer) return;
        const expanded = drawer.classList.toggle('expanded');
        const icon = btn.querySelector('i');
        const label = btn.querySelector('span');
        if (icon) icon.className = expanded ? 'bi bi-arrows-angle-contract' : 'bi bi-arrows-angle-expand';
        if (label) label.textContent = expanded ? 'Perkecil' : 'Perbesar';
    };

    document.addEventListener('DOMContentLoaded', () => {
        StayDirect.enhanceFormControls();
    });
    document.addEventListener('show.bs.offcanvas', (e) => {
        if (e.target) StayDirect.enhanceFormControls(e.target);
    });
</script>
@stack('scripts')
</body>
</html>
