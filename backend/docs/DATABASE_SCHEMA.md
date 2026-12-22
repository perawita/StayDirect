# Database Schema — StayDirect Hotel Management System

## Overview Tabel
Sistem menggunakan MySQL dengan 11 tabel inti (ditambah tabel bawaan Laravel `personal_access_tokens`, `cache`, `jobs`):

1. `users`: Akun staff/admin (`role`: `super_admin`, `admin_hotel`, `receptionist`, `cashier`, `housekeeping`, `is_active`).
2. `room_types`: Master tipe kamar (`name`, `slug`, `base_price`, `default_capacity`, `facilities` JSON, `is_active`, `softDeletes`).
3. `rooms`: Unit kamar (`room_type_id`, `room_number`, `floor`, `capacity`, `price_per_night`, `room_status`, `facilities` JSON, `photos` JSON, `softDeletes`).
4. `guests`: Data tamu (`name`, `email`, `phone`, `identity_type`, `identity_number`, `address`, `nationality`, `notes`, `softDeletes`).
5. `bookings`: Reservasi kamar (`booking_code`, `guest_id`, `room_id`, `check_in_date`, `check_out_date`, `total_nights`, `price_per_night`, `subtotal`, `additional_fee`, `discount`, `total_amount`, `paid_amount`, `remaining_amount`, `deposit_amount`, `booking_status`, `payment_status`, `hold_expires_at`, `created_by`, `softDeletes`).
6. `check_ins`: Riwayat check-in aktual (`booking_id` unique, `room_id`, `guest_id`, `actual_check_in_at`, `identity_verified`, `deposit_amount`, `checked_in_by`).
7. `check_outs`: Riwayat check-out aktual (`booking_id` unique, `room_charges`, `additional_charges_total`, `late_checkout_fee`, `discount_amount`, `final_total`, `deposit_used`, `deposit_refunded`, `amount_paid_at_checkout`, `remaining_balance`, `idempotency_key` unique, `checked_out_by`).
8. `additional_charges`: Biaya tambahan selama menginap (`booking_id`, `description`, `category`, `quantity`, `unit_price`, `total_price`, `created_by`).
9. `payments`: Transaksi pembayaran & deposit (`booking_id`, `transaction_code` unique, `payment_type`, `payment_method`, `amount`, `payment_status`, `payment_date`, `idempotency_key` unique, `received_by`, `softDeletes`).
10. `invoices`: Invoice final saat check-out (`invoice_number` unique, `booking_id` unique, `guest_id`, `line_items` JSON, `total_amount`, `paid_amount`, `deposit_used`, `deposit_refunded`, `status`, `issued_at`, `issued_by`).
11. `activity_logs`: Audit trail seluruh aksi penting admin (`user_id`, `action`, `subject_type`, `subject_id`, `description`, `properties` JSON, `ip_address`, `created_at`).

## Relasi Utama
- `RoomType` 1──N `Room`
- `Guest` 1──N `Booking`
- `Room` 1──N `Booking`
- `Booking` 1──1 `CheckIn`
- `Booking` 1──1 `CheckOut`
- `Booking` 1──1 `Invoice`
- `Booking` 1──N `Payment`
- `Booking` 1──N `AdditionalCharge`
- `User` 1──N `ActivityLog`
