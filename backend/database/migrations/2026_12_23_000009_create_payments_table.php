<?php

use App\Enums\PaymentStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained('bookings')->restrictOnDelete();
            $table->string('transaction_code', 40)->unique();
            $table->string('payment_type', 30)->index();
            $table->string('payment_method', 30);
            $table->decimal('amount', 14, 2);
            $table->string('payment_status', 30)->default(PaymentStatus::PAID->value)->index();
            $table->timestamp('payment_date')->index();
            $table->string('reference_number', 100)->nullable();
            $table->string('idempotency_key', 100)->nullable()->unique();
            $table->foreignId('received_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
