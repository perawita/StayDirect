# StayDirect Hotel Management System — API Documentation

**Base URL:** `/api/v1`  
**Authentication:** Laravel Sanctum (`Authorization: Bearer <token>`)  
**Content-Type:** `application/json`, `Accept: application/json`

## Standard Response Format

### Success (`200`, `201`)
```json
{
  "success": true,
  "message": "Pesan sukses",
  "data": {}
}
```

### Error (`401`, `403`, `404`, `409`, `422`, `500`)
```json
{
  "success": false,
  "message": "Pesan error",
  "errors": {}
}
```

---

## 1. Authentication

| Method | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| `POST` | `/api/v1/login` | Public | Login staff/admin & dapatkan Bearer token |
| `POST` | `/api/v1/logout` | Bearer | Cabut token saat ini |
| `GET` | `/api/v1/me` | Bearer | Profil user login |
| `PUT` | `/api/v1/profile` | Bearer | Update profil user login |

### `POST /api/v1/login`
Request Body:
```json
{
  "email": "admin@staydirect.test",
  "password": "password123",
  "device_name": "postman"
}
```

---

## 2. Room Types & Rooms

| Method | Endpoint | Roles | Deskripsi |
|---|---|---|---|
| `GET` | `/api/v1/room-types` | All Auth | Daftar tipe kamar (filter `search`, `is_active`) |
| `POST` | `/api/v1/room-types` | Super Admin, Admin Hotel | Tambah tipe kamar |
| `GET` | `/api/v1/room-types/{id}` | All Auth | Detail tipe kamar |
| `PUT` | `/api/v1/room-types/{id}` | Super Admin, Admin Hotel | Update tipe kamar |
| `DELETE` | `/api/v1/room-types/{id}` | Super Admin, Admin Hotel | Hapus tipe kamar |
| `GET` | `/api/v1/rooms` | All Auth | Daftar kamar (filter `room_type_id`, `room_status`, `floor`, `search`) |
| `POST` | `/api/v1/rooms` | Super Admin, Admin Hotel | Tambah kamar |
| `GET` | `/api/v1/rooms/{id}` | All Auth | Detail kamar |
| `PUT` | `/api/v1/rooms/{id}` | Super Admin, Admin Hotel | Update kamar |
| `DELETE` | `/api/v1/rooms/{id}` | Super Admin, Admin Hotel | Nonaktifkan kamar (`inactive`) |
| `PATCH` | `/api/v1/rooms/{id}/status` | Super Admin, Admin Hotel, Receptionist, Housekeeping | Update status kamar |
| `GET` | `/api/v1/rooms/availability` | All Auth | Cek ketersediaan kamar (`check_in_date`, `check_out_date`, `room_type_id`, `guests`) |

---

## 3. Guests

| Method | Endpoint | Roles | Deskripsi |
|---|---|---|---|
| `GET` | `/api/v1/guests` | Super Admin, Admin Hotel, Receptionist, Cashier | Daftar tamu (filter `search`) |
| `POST` | `/api/v1/guests` | Super Admin, Admin Hotel, Receptionist | Tambah tamu |
| `GET` | `/api/v1/guests/{id}` | Super Admin, Admin Hotel, Receptionist, Cashier | Detail tamu (identitas di-mask untuk Cashier) |
| `PUT` | `/api/v1/guests/{id}` | Super Admin, Admin Hotel, Receptionist | Update tamu |
| `GET` | `/api/v1/guests/{id}/bookings` | Super Admin, Admin Hotel, Receptionist, Cashier | Riwayat booking tamu |
| `GET` | `/api/v1/guests/{id}/transactions` | Super Admin, Admin Hotel, Receptionist, Cashier | Riwayat transaksi tamu |

---

## 4. Bookings

| Method | Endpoint | Roles | Deskripsi |
|---|---|---|---|
| `GET` | `/api/v1/bookings` | Super Admin, Admin Hotel, Receptionist, Cashier | Daftar booking (filter `search`, `booking_status`, `payment_status`, `room_type_id`, `check_in_date`, `check_out_date`) |
| `POST` | `/api/v1/bookings` | Super Admin, Admin Hotel, Receptionist | Buat booking baru |
| `GET` | `/api/v1/bookings/{id}` | Super Admin, Admin Hotel, Receptionist, Cashier | Detail booking |
| `PUT` | `/api/v1/bookings/{id}` | Super Admin, Admin Hotel, Receptionist | Update booking (`pending`/`confirmed`) |
| `POST` / `PATCH` | `/api/v1/bookings/{id}/confirm` | Super Admin, Admin Hotel, Receptionist | Konfirmasi booking |
| `POST` / `PATCH` | `/api/v1/bookings/{id}/cancel` | Super Admin, Admin Hotel, Receptionist | Batalkan booking |

### `POST /api/v1/bookings`
```json
{
  "guest_id": 1,
  "room_id": 5,
  "check_in_date": "2026-12-25",
  "check_out_date": "2026-12-28",
  "total_guests": 2,
  "notes": "Meminta kamar lantai dua"
}
```
Response (`201`):
```json
{
  "success": true,
  "message": "Booking berhasil dibuat.",
  "data": {
    "id": 1,
    "booking_code": "HTL-000001",
    "guest_id": 1,
    "room_id": 5,
    "check_in_date": "2026-12-25",
    "check_out_date": "2026-12-28",
    "total_nights": 3,
    "price_per_night": 500000,
    "total_amount": 1500000,
    "booking_status": "pending",
    "payment_status": "unpaid"
  }
}
```

---

## 5. Check-in & Check-out

| Method | Endpoint | Roles | Deskripsi |
|---|---|---|---|
| `GET` | `/api/v1/check-ins` | Super Admin, Admin Hotel, Receptionist | Riwayat check-in |
| `GET` | `/api/v1/check-ins/today` | Super Admin, Admin Hotel, Receptionist | Jadwal check-in hari ini |
| `POST` | `/api/v1/bookings/{id}/check-in` | Super Admin, Admin Hotel, Receptionist | Proses check-in tamu |
| `GET` | `/api/v1/check-outs` | Super Admin, Admin Hotel, Receptionist | Riwayat check-out |
| `GET` | `/api/v1/check-outs/today` | Super Admin, Admin Hotel, Receptionist | Daftar check-out hari ini (`?all_staying=1` untuk semua yang menginap) |
| `GET` | `/api/v1/bookings/{id}/checkout-summary` | Super Admin, Admin Hotel, Receptionist | Rincian tagihan check-out |
| `POST` | `/api/v1/bookings/{id}/check-out` | Super Admin, Admin Hotel, Receptionist | Proses check-out & terbitkan invoice |

---

## 6. Payments & Invoices

| Method | Endpoint | Roles | Deskripsi |
|---|---|---|---|
| `GET` | `/api/v1/payments` | Super Admin, Admin Hotel, Receptionist, Cashier | Daftar pembayaran |
| `POST` | `/api/v1/payments` | Super Admin, Admin Hotel, Cashier | Catat pembayaran / deposit (mendukung `idempotency_key`) |
| `GET` | `/api/v1/payments/{id}` | Super Admin, Admin Hotel, Receptionist, Cashier | Detail pembayaran |
| `GET` | `/api/v1/bookings/{id}/payments` | Super Admin, Admin Hotel, Receptionist, Cashier | Riwayat pembayaran booking |
| `POST` | `/api/v1/payments/{id}/refund` | Super Admin, Admin Hotel, Cashier | Proses refund pembayaran |
| `GET` | `/api/v1/invoices` | Super Admin, Admin Hotel, Receptionist, Cashier | Daftar invoice |
| `GET` | `/api/v1/invoices/{id}` | Super Admin, Admin Hotel, Receptionist, Cashier | Detail invoice |
| `GET` | `/api/v1/invoices/{id}/download` | Super Admin, Admin Hotel, Receptionist, Cashier | Download invoice (text) |

---

## 7. Dashboard & Reports

| Method | Endpoint | Roles | Deskripsi |
|---|---|---|---|
| `GET` | `/api/v1/dashboard/summary` | Super Admin, Admin Hotel, Receptionist, Cashier | Statistik kamar, booking, pendapatan |
| `GET` | `/api/v1/dashboard/revenue` | Super Admin, Admin Hotel, Receptionist, Cashier | Grafik pendapatan (`?days=7`) |
| `GET` | `/api/v1/dashboard/occupancy` | Super Admin, Admin Hotel, Receptionist, Cashier | Grafik okupansi (`?days=7`) |
| `GET` | `/api/v1/dashboard/recent-bookings` | Super Admin, Admin Hotel, Receptionist, Cashier | Booking terbaru |
| `GET` | `/api/v1/dashboard/check-ins-today` | Super Admin, Admin Hotel, Receptionist, Cashier | Daftar check-in hari ini |
| `GET` | `/api/v1/dashboard/check-outs-today` | Super Admin, Admin Hotel, Receptionist, Cashier | Daftar check-out hari ini |
| `GET` | `/api/v1/reports/bookings` | Super Admin, Admin Hotel, Cashier | Laporan booking (`?period=today\|week\|month\|year\|custom`) |
| `GET` | `/api/v1/reports/revenue` | Super Admin, Admin Hotel, Cashier | Laporan pendapatan |
| `GET` | `/api/v1/reports/occupancy` | Super Admin, Admin Hotel, Cashier | Laporan okupansi |
| `GET` | `/api/v1/reports/payments` | Super Admin, Admin Hotel, Cashier | Laporan pembayaran |
| `GET` | `/api/v1/reports/check-ins` | Super Admin, Admin Hotel, Cashier | Laporan check-in |
| `GET` | `/api/v1/reports/check-outs` | Super Admin, Admin Hotel, Cashier | Laporan check-out |
