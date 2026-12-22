<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ota_calendar_feeds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('room_id')->constrained('rooms')->cascadeOnDelete();
            $table->string('platform', 40); // airbnb, booking_com, other_ical
            $table->string('name', 120);
            $table->text('ical_url');
            $table->boolean('is_active')->default(true);
            $table->timestamp('last_synced_at')->nullable();
            $table->string('last_status', 30)->default('pending'); // synced, conflict, error, pending
            $table->text('last_message')->nullable();
            $table->timestamps();
        });

        Schema::create('calendar_blocks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('room_id')->constrained('rooms')->cascadeOnDelete();
            $table->foreignId('ota_calendar_feed_id')->nullable()->constrained('ota_calendar_feeds')->nullOnDelete();
            $table->foreignId('booking_id')->nullable()->constrained('bookings')->nullOnDelete();
            $table->string('source', 40); // web_booking, airbnb, booking_com, manual
            $table->string('external_uid', 191)->nullable();
            $table->string('summary', 191)->default('Reserved');
            $table->date('start_date');
            $table->date('end_date');
            $table->boolean('has_conflict')->default(false);
            $table->timestamps();

            $table->index(['room_id', 'start_date', 'end_date']);
        });

        Schema::create('ota_sync_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ota_calendar_feed_id')->nullable()->constrained('ota_calendar_feeds')->nullOnDelete();
            $table->foreignId('room_id')->nullable()->constrained('rooms')->nullOnDelete();
            $table->string('platform', 40);
            $table->unsignedInteger('events_imported')->default(0);
            $table->unsignedInteger('conflicts_detected')->default(0);
            $table->string('status', 30); // success, conflict, error
            $table->text('message');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ota_sync_logs');
        Schema::dropIfExists('calendar_blocks');
        Schema::dropIfExists('ota_calendar_feeds');
    }
};
