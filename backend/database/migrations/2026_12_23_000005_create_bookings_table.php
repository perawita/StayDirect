<?php

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('booking_code', 30)->unique();
            $table->foreignId('guest_id')->constrained('guests')->restrictOnDelete();
            $table->foreignId('room_id')->constrained('rooms')->restrictOnDelete();
            $table->date('check_in_date')->index();
            $table->date('check_out_date')->index();
            $table->unsignedSmallInteger('total_nights');
            $table->unsignedTinyInteger('total_guests')->default(1);
            $table->decimal('price_per_night', 12, 2);
            $table->decimal('subtotal', 14, 2);
            $table->decimal('additional_fee', 14, 2)->default(0);
            $table->decimal('discount', 14, 2)->default(0);
            $table->decimal('total_amount', 14, 2);
            $table->decimal('paid_amount', 14, 2)->default(0);
            $table->decimal('remaining_amount', 14, 2);
            $table->decimal('deposit_amount', 14, 2)->default(0);
            $table->string('booking_status', 30)->default(BookingStatus::PENDING->value)->index();
            $table->string('payment_status', 30)->default(PaymentStatus::UNPAID->value)->index();
            $table->timestamp('hold_expires_at')->nullable()->index();
            $table->text('notes')->nullable();
            $table->text('cancelled_reason')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['room_id', 'booking_status', 'check_in_date', 'check_out_date'], 'bookings_availability_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};
