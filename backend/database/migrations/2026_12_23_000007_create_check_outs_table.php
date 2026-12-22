<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('check_outs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->unique()->constrained('bookings')->restrictOnDelete();
            $table->foreignId('room_id')->constrained('rooms')->restrictOnDelete();
            $table->foreignId('guest_id')->constrained('guests')->restrictOnDelete();
            $table->timestamp('actual_check_out_at')->index();
            $table->decimal('room_charges', 14, 2);
            $table->decimal('additional_charges_total', 14, 2)->default(0);
            $table->decimal('late_checkout_fee', 14, 2)->default(0);
            $table->decimal('discount_amount', 14, 2)->default(0);
            $table->decimal('final_total', 14, 2);
            $table->decimal('deposit_used', 14, 2)->default(0);
            $table->decimal('deposit_refunded', 14, 2)->default(0);
            $table->timestamp('deposit_refunded_at')->nullable();
            $table->decimal('amount_paid_at_checkout', 14, 2)->default(0);
            $table->decimal('remaining_balance', 14, 2)->default(0);
            $table->string('idempotency_key', 100)->nullable()->unique();
            $table->text('notes')->nullable();
            $table->foreignId('checked_out_by')->constrained('users')->restrictOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('check_outs');
    }
};
