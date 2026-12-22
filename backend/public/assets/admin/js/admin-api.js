window.StayDirect = (() => {
    const TOKEN_KEY = 'sd_admin_token';
    const USER_KEY = 'sd_admin_user';
    const THEME_KEY = 'sd_admin_theme';
    const API_BASE = '/api/v1';

    function getToken() {
        return localStorage.getItem(TOKEN_KEY);
    }

    function setAuth(token, user) {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    }

    function clearAuth() {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
    }

    function getUser() {
        try {
            return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
        } catch {
            return null;
        }
    }

    function requireAuth() {
        if (!getToken()) {
            window.location.href = '/admin/login';
            return false;
        }
        return true;
    }

    async function api(endpoint, options = {}) {
        const token = getToken();
        const headers = {
            'Accept': 'application/json',
            ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            ...(options.headers || {}),
        };

        const response = await fetch(`${API_BASE}${endpoint}`, {
            ...options,
            headers,
        });

        if (response.status === 401 && !endpoint.includes('/login')) {
            clearAuth();
            window.location.href = '/admin/login';
            throw new Error('Sesi berakhir. Silakan login kembali.');
        }

        const contentType = response.headers.get('content-type') || '';
        const payload = contentType.includes('application/json') ? await response.json() : await response.text();

        if (!response.ok) {
            const err = new Error(payload?.message || 'Terjadi kesalahan pada server.');
            err.status = response.status;
            err.errors = payload?.errors || {};
            throw err;
        }

        return payload;
    }

    function toast(message, type = 'success') {
        const container = document.getElementById('sdToastContainer');
        if (!container) return;

        const bgClass = {
            success: 'text-bg-success',
            danger: 'text-bg-danger',
            warning: 'text-bg-warning',
            info: 'text-bg-info',
        }[type] || 'text-bg-primary';

        const el = document.createElement('div');
        el.className = `toast align-items-center ${bgClass} border-0 shadow`;
        el.setAttribute('role', 'alert');
        el.innerHTML = `
            <div class="d-flex">
                <div class="toast-body fw-medium">${escapeHtml(message)}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;
        container.appendChild(el);
        const bsToast = new bootstrap.Toast(el, { delay: 3500 });
        bsToast.show();
        el.addEventListener('hidden.bs.toast', () => el.remove());
    }

    function confirmModal({ title = 'Konfirmasi', message = 'Apakah Anda yakin?', confirmText = 'Ya, Lanjutkan', confirmClass = 'btn-danger' }) {
        return new Promise((resolve) => {
            const modalEl = document.getElementById('sdConfirmModal');
            if (!modalEl) return resolve(window.confirm(message));

            modalEl.querySelector('#sdConfirmTitle').textContent = title;
            modalEl.querySelector('#sdConfirmMessage').textContent = message;
            const okBtn = modalEl.querySelector('#sdConfirmOkBtn');
            okBtn.className = `btn ${confirmClass}`;
            okBtn.textContent = confirmText;

            const bsModal = bootstrap.Modal.getOrCreateInstance(modalEl);
            let resolved = false;

            const onConfirm = () => {
                resolved = true;
                bsModal.hide();
                resolve(true);
            };
            const onHide = () => {
                okBtn.removeEventListener('click', onConfirm);
                modalEl.removeEventListener('hidden.bs.modal', onHide);
                if (!resolved) resolve(false);
            };

            okBtn.addEventListener('click', onConfirm);
            modalEl.addEventListener('hidden.bs.modal', onHide);
            bsModal.show();
        });
    }

    function setBtnLoading(btn, loading, loadingText = 'Memproses...') {
        if (!btn) return;
        if (loading) {
            btn.dataset.originalHtml = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span>${escapeHtml(loadingText)}`;
        } else {
            btn.disabled = false;
            if (btn.dataset.originalHtml) {
                btn.innerHTML = btn.dataset.originalHtml;
            }
        }
    }

    function formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(Number(amount || 0));
    }

    function formatDate(dateStr) {
        if (!dateStr) return '-';
        const d = new Date(dateStr);
        if (Number.isNaN(d.getTime())) return dateStr;
        return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    function formatDateTime(dateStr) {
        if (!dateStr) return '-';
        const d = new Date(dateStr);
        if (Number.isNaN(d.getTime())) return dateStr;
        return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    }

    function bookingStatusBadge(status) {
        const map = {
            pending: ['bg-warning-subtle text-warning-emphasis border border-warning-subtle', 'Pending'],
            confirmed: ['bg-info-subtle text-info-emphasis border border-info-subtle', 'Confirmed'],
            checked_in: ['bg-primary-subtle text-primary-emphasis border border-primary-subtle', 'Checked-in'],
            checked_out: ['bg-success-subtle text-success-emphasis border border-success-subtle', 'Checked-out'],
            cancelled: ['bg-danger-subtle text-danger-emphasis border border-danger-subtle', 'Cancelled'],
            no_show: ['bg-secondary-subtle text-secondary-emphasis', 'No Show'],
        };
        const [cls, label] = map[status] || ['bg-secondary-subtle text-secondary', status || '-'];
        return `<span class="badge rounded-pill px-2 py-1 ${cls}">${label}</span>`;
    }

    function paymentStatusBadge(status) {
        const map = {
            unpaid: ['bg-danger-subtle text-danger-emphasis', 'Unpaid'],
            partial: ['bg-warning-subtle text-warning-emphasis', 'Partial'],
            paid: ['bg-success-subtle text-success-emphasis', 'Paid'],
            refunded: ['bg-secondary-subtle text-secondary-emphasis', 'Refunded'],
        };
        const [cls, label] = map[status] || ['bg-secondary-subtle text-secondary', status || '-'];
        return `<span class="badge rounded-pill px-2 py-1 ${cls}">${label}</span>`;
    }

    function roomStatusBadge(status) {
        const map = {
            available: ['bg-success-subtle text-success-emphasis', 'Available'],
            occupied: ['bg-primary-subtle text-primary-emphasis', 'Occupied'],
            cleaning: ['bg-warning-subtle text-warning-emphasis', 'Cleaning'],
            maintenance: ['bg-danger-subtle text-danger-emphasis', 'Maintenance'],
            inactive: ['bg-secondary-subtle text-secondary-emphasis', 'Inactive'],
        };
        const [cls, label] = map[status] || ['bg-secondary-subtle text-secondary', status || '-'];
        return `<span class="badge rounded-pill px-2 py-1 ${cls}">${label}</span>`;
    }

    function skeletonRows(cols, rows = 5) {
        return Array.from({ length: rows }).map(() =>
            `<tr>${Array.from({ length: cols }).map(() => `<td><span class="sd-skeleton"></span></td>`).join('')}</tr>`
        ).join('');
    }

    function emptyStateRow(cols, message = 'Belum ada data.', icon = 'bi-inbox') {
        return `<tr><td colspan="${cols}" class="text-center py-5 text-body-secondary">
            <i class="bi ${icon} fs-2 d-block mb-2 opacity-50"></i>${escapeHtml(message)}
        </td></tr>`;
    }

    function errorStateRow(cols, message = 'Gagal memuat data.') {
        return `<tr><td colspan="${cols}" class="text-center py-5 text-danger">
            <i class="bi bi-exclamation-triangle fs-2 d-block mb-2"></i>${escapeHtml(message)}
        </td></tr>`;
    }

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function renderPagination(container, meta, onPageChange) {
        if (!container || !meta || meta.last_page <= 1) {
            if (container) container.innerHTML = '';
            return;
        }
        let html = '<ul class="pagination pagination-sm mb-0 justify-content-end">';
        html += `<li class="page-item ${meta.current_page <= 1 ? 'disabled' : ''}">
            <button class="page-link" data-page="${meta.current_page - 1}">&laquo;</button></li>`;
        for (let p = 1; p <= meta.last_page; p++) {
            if (p === 1 || p === meta.last_page || Math.abs(p - meta.current_page) <= 1) {
                html += `<li class="page-item ${p === meta.current_page ? 'active' : ''}">
                    <button class="page-link" data-page="${p}">${p}</button></li>`;
            }
        }
        html += `<li class="page-item ${meta.current_page >= meta.last_page ? 'disabled' : ''}">
            <button class="page-link" data-page="${meta.current_page + 1}">&raquo;</button></li>`;
        html += '</ul>';
        container.innerHTML = html;
        container.querySelectorAll('button[data-page]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const page = Number(btn.dataset.page);
                if (page >= 1 && page <= meta.last_page && page !== meta.current_page) {
                    onPageChange(page);
                }
            });
        });
    }

    function initTheme() {
        const saved = localStorage.getItem(THEME_KEY) || 'light';
        document.documentElement.setAttribute('data-bs-theme', saved);
    }

    function toggleTheme() {
        const current = document.documentElement.getAttribute('data-bs-theme') || 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-bs-theme', next);
        localStorage.setItem(THEME_KEY, next);
    }

    function enhanceSelect(sel) {
        if (!sel || sel.dataset.sdEnhanced === '1') return;
        sel.dataset.sdEnhanced = '1';
        sel.classList.add('d-none');

        const wrapper = document.createElement('div');
        wrapper.className = 'sd-custom-select';
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'sd-custom-select-trigger';
        const labelSpan = document.createElement('span');
        labelSpan.className = 'text-truncate';
        const icon = document.createElement('i');
        icon.className = 'bi bi-chevron-down small text-body-secondary';
        trigger.append(labelSpan, icon);

        const menu = document.createElement('div');
        menu.className = 'sd-custom-select-menu';
        menu.setAttribute('role', 'listbox');

        wrapper.append(trigger, menu);
        sel.parentNode.insertBefore(wrapper, sel.nextSibling);

        function syncOptions() {
            menu.innerHTML = '';
            const opts = Array.from(sel.options);
            const selectedOpt = opts.find((o) => o.value === sel.value) || opts[0];
            labelSpan.textContent = selectedOpt ? selectedOpt.textContent : 'Pilih...';

            opts.forEach((opt) => {
                const item = document.createElement('button');
                item.type = 'button';
                item.className = 'sd-custom-select-option' + (opt.value === sel.value ? ' selected' : '');
                item.innerHTML = `<span class="text-truncate">${escapeHtml(opt.textContent || '')}</span>` +
                    (opt.value === sel.value ? '<i class="bi bi-check2"></i>' : '');
                item.addEventListener('click', (e) => {
                    e.stopPropagation();
                    sel.value = opt.value;
                    sel.dispatchEvent(new Event('change', { bubbles: true }));
                    wrapper.classList.remove('open');
                    syncOptions();
                });
                menu.appendChild(item);
            });
        }

        syncOptions();
        sel.addEventListener('change', syncOptions);
        new MutationObserver(syncOptions).observe(sel, { childList: true, subtree: true });

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            document.querySelectorAll('.sd-custom-select.open, .sd-custom-date.open').forEach((el) => {
                if (el !== wrapper) el.classList.remove('open');
            });
            wrapper.classList.toggle('open');
        });
    }

    function enhanceDateInput(inp) {
        if (!inp || inp.dataset.sdEnhanced === '1') return;
        inp.dataset.sdEnhanced = '1';
        inp.classList.add('d-none');

        const wrapper = document.createElement('div');
        wrapper.className = 'sd-custom-date';
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'sd-custom-date-trigger';
        const icon = document.createElement('i');
        icon.className = 'bi bi-calendar3 text-primary';
        const labelSpan = document.createElement('span');
        labelSpan.className = 'text-truncate';
        trigger.append(icon, labelSpan);

        const popover = document.createElement('div');
        popover.className = 'sd-custom-date-popover';
        wrapper.append(trigger, popover);
        inp.parentNode.insertBefore(wrapper, inp.nextSibling);

        let viewDate = inp.value ? new Date(inp.value + 'T00:00:00') : new Date();
        if (isNaN(viewDate.getTime())) viewDate = new Date();

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        const days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

        function updateLabel() {
            if (inp.value) {
                const d = new Date(inp.value + 'T00:00:00');
                labelSpan.textContent = isNaN(d.getTime())
                    ? inp.value
                    : `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${d.getFullYear()}`;
            } else {
                labelSpan.textContent = 'Pilih tanggal';
            }
        }

        function renderCalendar() {
            const year = viewDate.getFullYear();
            const month = viewDate.getMonth();
            const firstDay = new Date(year, month, 1);
            const startOffset = (firstDay.getDay() + 6) % 7;
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            const todayIso = new Date().toISOString().slice(0, 10);

            popover.innerHTML = `
                <div class="d-flex align-items-center justify-content-between mb-2">
                    <button type="button" class="btn btn-sm btn-light px-2 py-1 sd-cal-prev"><i class="bi bi-chevron-left"></i></button>
                    <strong class="small">${months[month]} ${year}</strong>
                    <button type="button" class="btn btn-sm btn-light px-2 py-1 sd-cal-next"><i class="bi bi-chevron-right"></i></button>
                </div>
                <div class="sd-cal-grid text-center mb-1">
                    ${days.map((d) => `<span class="text-body-secondary" style="font-size:0.7rem;font-weight:600">${d}</span>`).join('')}
                </div>
                <div class="sd-cal-grid sd-cal-days"></div>
            `;

            const grid = popover.querySelector('.sd-cal-days');
            for (let i = 0; i < startOffset; i++) {
                grid.appendChild(document.createElement('span'));
            }
            for (let d = 1; d <= daysInMonth; d++) {
                const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'sd-cal-day' +
                    (inp.value === iso ? ' selected' : '') +
                    (todayIso === iso ? ' today' : '');
                btn.textContent = String(d);
                if (inp.min && iso < inp.min) btn.disabled = true;
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    inp.value = iso;
                    inp.dispatchEvent(new Event('input', { bubbles: true }));
                    inp.dispatchEvent(new Event('change', { bubbles: true }));
                    updateLabel();
                    wrapper.classList.remove('open');
                });
                grid.appendChild(btn);
            }

            popover.querySelector('.sd-cal-prev').addEventListener('click', (e) => {
                e.stopPropagation();
                viewDate = new Date(year, month - 1, 1);
                renderCalendar();
            });
            popover.querySelector('.sd-cal-next').addEventListener('click', (e) => {
                e.stopPropagation();
                viewDate = new Date(year, month + 1, 1);
                renderCalendar();
            });
        }

        updateLabel();
        inp.addEventListener('change', updateLabel);
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            if (inp.value) {
                const parsed = new Date(inp.value + 'T00:00:00');
                if (!isNaN(parsed.getTime())) viewDate = parsed;
            }
            renderCalendar();
            document.querySelectorAll('.sd-custom-select.open, .sd-custom-date.open').forEach((el) => {
                if (el !== wrapper) el.classList.remove('open');
            });
            wrapper.classList.toggle('open');
        });
    }

    function enhanceFormControls(root = document) {
        root.querySelectorAll('select.form-select').forEach(enhanceSelect);
        root.querySelectorAll('input[type="date"]').forEach(enhanceDateInput);
    }

    document.addEventListener('click', () => {
        document.querySelectorAll('.sd-custom-select.open, .sd-custom-date.open').forEach((el) => {
            el.classList.remove('open');
        });
    });

    return {
        getToken, setAuth, clearAuth, getUser, requireAuth,
        api, toast, confirmModal, setBtnLoading,
        formatCurrency, formatDate, formatDateTime,
        bookingStatusBadge, paymentStatusBadge, roomStatusBadge,
        skeletonRows, emptyStateRow, errorStateRow, escapeHtml,
        renderPagination, initTheme, toggleTheme, enhanceFormControls,
    };
})();
