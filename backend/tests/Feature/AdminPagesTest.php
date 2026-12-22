<?php

namespace Tests\Feature;

use Tests\TestCase;

class AdminPagesTest extends TestCase
{
    public function test_admin_pages_render_successfully_with_local_assets(): void
    {
        $this->get('/admin')->assertRedirect('/admin/dashboard');

        $pages = [
            '/admin/login',
            '/admin/dashboard',
            '/admin/bookings',
            '/admin/bookings/create',
            '/admin/bookings/1',
            '/admin/check-in',
            '/admin/check-out',
            '/admin/rooms',
            '/admin/guests',
            '/admin/payments',
            '/admin/reports',
            '/admin/settings',
        ];

        foreach ($pages as $url) {
            $this->get($url)->assertOk();
        }

        $this->assertFileExists(public_path('assets/vendor/bootstrap/css/bootstrap.min.css'));
        $this->assertFileExists(public_path('assets/vendor/bootstrap/js/bootstrap.bundle.min.js'));
        $this->assertFileExists(public_path('assets/vendor/bootstrap-icons/bootstrap-icons.min.css'));
        $this->assertFileExists(public_path('assets/vendor/chartjs/chart.umd.min.js'));
        $this->assertFileExists(public_path('assets/admin/css/admin.css'));
        $this->assertFileExists(public_path('assets/admin/js/admin-api.js'));
    }
}
