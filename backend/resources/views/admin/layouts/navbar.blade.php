<header class="sd-navbar sticky-top px-3 px-lg-4 py-2 d-flex align-items-center justify-content-between gap-3">
    <div class="d-flex align-items-center gap-3">
        <button type="button" id="sdSidebarToggle" class="btn btn-light btn-sm rounded-3 border" title="Toggle Sidebar">
            <i class="bi bi-list fs-5"></i>
        </button>
        <div>
            <h5 class="mb-0 fw-bold">@yield('page-title', 'Dashboard')</h5>
            <nav aria-label="breadcrumb" class="d-none d-sm-block">
                <ol class="breadcrumb mb-0 small">
                    <li class="breadcrumb-item"><a href="{{ route('admin.dashboard') }}" class="text-decoration-none">Admin</a></li>
                    @yield('breadcrumb')
                </ol>
            </nav>
        </div>
    </div>

    <div class="d-flex align-items-center gap-2 gap-md-3">
        <form class="d-none d-md-flex" onsubmit="event.preventDefault(); const q=this.querySelector('input').value.trim(); if(q) window.location.href='/admin/bookings?search='+encodeURIComponent(q);">
            <div class="input-group input-group-sm">
                <span class="input-group-text bg-transparent border-end-0"><i class="bi bi-search"></i></span>
                <input type="search" class="form-control border-start-0" placeholder="Cari kode booking / tamu...">
            </div>
        </form>

        <button type="button" id="sdThemeToggle" class="btn btn-light btn-sm rounded-circle border" style="width:36px;height:36px;" title="Toggle Dark Mode">
            <i class="bi bi-moon-stars"></i>
        </button>

        <a href="{{ route('admin.check-in.index') }}" class="btn btn-light btn-sm rounded-circle border position-relative" style="width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;" title="Jadwal Check-in Hari Ini">
            <i class="bi bi-bell"></i>
        </a>

        <div class="dropdown">
            <button class="btn btn-light btn-sm rounded-pill border d-flex align-items-center gap-2 px-2 py-1 dropdown-toggle" type="button" data-bs-toggle="dropdown">
                <span class="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center" style="width:28px;height:28px;">
                    <i class="bi bi-person-fill small"></i>
                </span>
                <span class="d-none d-sm-inline text-start lh-1">
                    <span class="d-block fw-semibold small" id="sdNavbarUserName">Admin</span>
                    <span class="d-block text-body-secondary" style="font-size:0.65rem;" id="sdNavbarUserRole">STAFF</span>
                </span>
            </button>
            <ul class="dropdown-menu dropdown-menu-end shadow border-0 rounded-3">
                <li><a class="dropdown-item" href="{{ route('admin.settings.index') }}"><i class="bi bi-person-gear me-2"></i>Profil & Pengaturan</a></li>
                <li><hr class="dropdown-divider"></li>
                <li><button class="dropdown-item text-danger" id="sdLogoutBtn"><i class="bi bi-box-arrow-right me-2"></i>Logout</button></li>
            </ul>
        </div>
    </div>
</header>
