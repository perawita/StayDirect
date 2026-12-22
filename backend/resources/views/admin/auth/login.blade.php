<!DOCTYPE html>
<html lang="id" data-bs-theme="light">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login Admin — StayDirect Hotel</title>
    <link rel="stylesheet" href="{{ asset('assets/vendor/bootstrap/css/bootstrap.min.css') }}">
    <link rel="stylesheet" href="{{ asset('assets/vendor/bootstrap-icons/bootstrap-icons.min.css') }}">
    <link rel="stylesheet" href="{{ asset('assets/admin/css/admin.css') }}">
</head>
<body class="d-flex align-items-center justify-content-center min-vh-100 p-3" style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #312e81 100%);">
<div class="card sd-card shadow-lg border-0 rounded-4 overflow-hidden" style="max-width: 420px; width: 100%;">
    <div class="card-body p-4 p-md-5">
        <div class="text-center mb-4">
            <div class="sd-brand-icon mx-auto mb-3" style="width:52px;height:52px;font-size:1.5rem;">
                <i class="bi bi-building-check"></i>
            </div>
            <h4 class="fw-bold mb-1">StayDirect Admin</h4>
            <p class="text-body-secondary small mb-0">Masuk ke sistem manajemen operasional hotel</p>
        </div>

        <div id="loginError" class="alert alert-danger d-none small py-2"></div>

        <form id="loginForm">
            <div class="mb-3">
                <label class="form-label small fw-semibold">Email</label>
                <div class="input-group">
                    <span class="input-group-text"><i class="bi bi-envelope"></i></span>
                    <input type="email" id="email" class="form-control" placeholder="admin@staydirect.test" required>
                </div>
            </div>
            <div class="mb-4">
                <label class="form-label small fw-semibold">Password</label>
                <div class="input-group">
                    <span class="input-group-text"><i class="bi bi-lock"></i></span>
                    <input type="password" id="password" class="form-control" placeholder="••••••••" required>
                </div>
            </div>
            <button type="submit" id="loginBtn" class="btn btn-primary w-100 py-2 fw-semibold rounded-3">
                <i class="bi bi-box-arrow-in-right me-1"></i> Masuk
            </button>
        </form>
    </div>
</div>

<script src="{{ asset('assets/vendor/bootstrap/js/bootstrap.bundle.min.js') }}"></script>
<script src="{{ asset('assets/admin/js/admin-api.js') }}"></script>
<script>
    if (StayDirect.getToken()) {
        window.location.href = '/admin/dashboard';
    }

    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('loginBtn');
        const errBox = document.getElementById('loginError');
        errBox.classList.add('d-none');

        StayDirect.setBtnLoading(btn, true, 'Memverifikasi...');
        try {
            const res = await StayDirect.api('/login', {
                method: 'POST',
                body: JSON.stringify({
                    email: document.getElementById('email').value.trim(),
                    password: document.getElementById('password').value,
                    device_name: 'admin-web',
                }),
            });
            StayDirect.setAuth(res.data.token, res.data.user);
            window.location.href = '/admin/dashboard';
        } catch (err) {
            errBox.textContent = err.message || 'Login gagal.';
            errBox.classList.remove('d-none');
            StayDirect.setBtnLoading(btn, false);
        }
    });
</script>
</body>
</html>
