<aside id="sdSidebar" class="sd-sidebar">
    <a href="{{ route('admin.dashboard') }}" class="sd-brand">
        <span class="sd-brand-icon"><i class="bi bi-building-check"></i></span>
        <span class="sd-brand-text fs-5">StayDirect</span>
    </a>

    <div class="flex-grow-1 overflow-y-auto py-2">
        <div class="sd-nav-section">Utama</div>
        <a href="{{ route('admin.dashboard') }}" class="sd-nav-link {{ request()->routeIs('admin.dashboard') ? 'active' : '' }}">
            <i class="bi bi-grid-1x2-fill"></i>
            <span class="sd-nav-label">Dashboard</span>
        </a>

        <div class="sd-nav-section">Operasional</div>
        <a href="{{ route('admin.bookings.index') }}" class="sd-nav-link {{ request()->routeIs('admin.bookings.*') ? 'active' : '' }}">
            <i class="bi bi-calendar2-check-fill"></i>
            <span class="sd-nav-label">Booking</span>
        </a>
        <a href="{{ route('admin.calendar-sync.index') }}" class="sd-nav-link {{ request()->routeIs('admin.calendar-sync.*') ? 'active' : '' }}">
            <i class="bi bi-arrow-repeat"></i>
            <span class="sd-nav-label">Kalender &amp; Sync OTA</span>
        </a>
        <a href="{{ route('admin.check-in.index') }}" class="sd-nav-link {{ request()->routeIs('admin.check-in.*') ? 'active' : '' }}">
            <i class="bi bi-box-arrow-in-right"></i>
            <span class="sd-nav-label">Check-in</span>
        </a>
        <a href="{{ route('admin.check-out.index') }}" class="sd-nav-link {{ request()->routeIs('admin.check-out.*') ? 'active' : '' }}">
            <i class="bi bi-box-arrow-right"></i>
            <span class="sd-nav-label">Check-out</span>
        </a>

        <div class="sd-nav-section">Master Data</div>
        <a href="{{ route('admin.rooms.index') }}" class="sd-nav-link {{ request()->routeIs('admin.rooms.*') ? 'active' : '' }}">
            <i class="bi bi-door-open-fill"></i>
            <span class="sd-nav-label">Data Kamar</span>
        </a>
        <a href="{{ route('admin.guests.index') }}" class="sd-nav-link {{ request()->routeIs('admin.guests.*') ? 'active' : '' }}">
            <i class="bi bi-people-fill"></i>
            <span class="sd-nav-label">Data Tamu</span>
        </a>

        <div class="sd-nav-section">Keuangan & Sistem</div>
        <a href="{{ route('admin.payments.index') }}" class="sd-nav-link {{ request()->routeIs('admin.payments.*') ? 'active' : '' }}">
            <i class="bi bi-credit-card-2-front-fill"></i>
            <span class="sd-nav-label">Pembayaran</span>
        </a>
        <a href="{{ route('admin.reports.index') }}" class="sd-nav-link {{ request()->routeIs('admin.reports.*') ? 'active' : '' }}">
            <i class="bi bi-bar-chart-line-fill"></i>
            <span class="sd-nav-label">Laporan</span>
        </a>
        <a href="{{ route('admin.settings.index') }}" class="sd-nav-link {{ request()->routeIs('admin.settings.*') ? 'active' : '' }}">
            <i class="bi bi-gear-fill"></i>
            <span class="sd-nav-label">Pengaturan</span>
        </a>
    </div>
</aside>
