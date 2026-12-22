<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('check_ins', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->unique()->constrained('bookings')->restrictOnDelete();
            $table->foreignId('room_id')->constrained('rooms')->restrictOnDelete();
            $table->foreignId('guest_id')->constrained('guests')->restrictOnDelete();
            $table->timestamp('actual_check_in_at')->index();
            $table->boolean('identity_verified')->default(false);
            $table->string('verified_identity_type', 30)->nullable();
            $table->string('verified_identity_number', 60)->nullable();
            $table->decimal('deposit_amount', 14, 2)->default(0);
            $table->text('notes')->nullable();
            $table->foreignId('checked_in_by')->constrained('users')->restrictOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('check_ins');
    }
};
