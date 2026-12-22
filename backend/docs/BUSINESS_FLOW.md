# Business Flow — StayDirect Hotel Management System

## 1. Alur Reservasi & Anti Double-Booking
1. Staff memeriksa ketersediaan kamar via `GET /api/v1/rooms/availability?check_in_date=...&check_out_date=...`.
2. Staff membuat booking via `POST /api/v1/bookings`.
3. `BookingService` membuka `DB::transaction()` dan mengunci baris `rooms` dengan `lockForUpdate()`.
4. Sistem memvalidasi kapasitas tamu, status kamar (`inactive`/`maintenance` ditolak), dan memeriksa bentrok tanggal terhadap booking aktif (`confirmed`, `checked_in`, serta `pending` yang `hold_expires_at` belum kedaluwarsa).
5. Harga (`price_per_night`, `subtotal`, `total_amount`) dihitung di backend dan disimpan ke `bookings` dengan status awal `pending` (`hold_expires_at = +2 jam`).
6. Booking dapat dikonfirmasi (`confirm`) menjadi `confirmed` atau dibatalkan (`cancel`) menjadi `cancelled`.

## 2. Alur Check-in
1. Resepsionis melihat jadwal check-in hari ini via `GET /api/v1/check-ins/today`.
2. Resepsionis memverifikasi identitas tamu dan memanggil `POST /api/v1/bookings/{id}/check-in`.
3. Sistem memvalidasi: booking belum check-in/batal, kamar berstatus `available`, kapasitas mencukupi, dan kebijakan *early check-in* terpenuhi.
4. Jika ada deposit jaminan, dicatat sebagai `Payment` bertipe `deposit` (terpisah dari `paid_amount` biaya kamar).
5. Status booking berubah menjadi `checked_in`, status kamar berubah menjadi `occupied`, dan aktivitas dicatat di `activity_logs`.

## 3. Alur Pembayaran
1. Kasir/Admin mencatat pembayaran (`booking_payment` atau `deposit`) melalui `POST /api/v1/payments` dengan dukungan `idempotency_key`.
2. `booking_payment` memperbarui `paid_amount`, `remaining_amount`, dan `payment_status` (`unpaid` → `partial` → `paid`).
3. Refund (`POST /api/v1/payments/{id}/refund`) tidak diizinkan ganda dan otomatis menyesuaikan saldo booking.

## 4. Alur Check-out & Invoice
1. Resepsionis memeriksa rincian tagihan via `GET /api/v1/bookings/{id}/checkout-summary`.
2. Resepsionis memproses check-out via `POST /api/v1/bookings/{id}/check-out` (dapat menyertakan `additional_charges` dan `late_checkout_fee`).
3. Sistem menghitung total akhir, menggunakan deposit yang tersedia jika `use_deposit = true`, mengembalikan sisa deposit (`deposit_refund`), dan memvalidasi pelunasan sisa tagihan.
4. Status booking menjadi `checked_out`, status kamar menjadi `cleaning`, dan `Invoice` (`INV-YYYYMM-XXXXXX`) diterbitkan otomatis.
5. Setelah kamar dibersihkan, Housekeeping mengubah status kamar menjadi `available` via `PATCH /api/v1/rooms/{id}/status`.
