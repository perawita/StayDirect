<?php

use App\Enums\RoomStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rooms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('room_type_id')->constrained('room_types')->restrictOnDelete();
            $table->string('room_number', 20)->unique();
            $table->unsignedSmallInteger('floor')->default(1);
            $table->unsignedTinyInteger('capacity')->default(2);
            $table->decimal('price_per_night', 12, 2);
            $table->string('room_status', 30)->default(RoomStatus::AVAILABLE->value)->index();
            $table->text('description')->nullable();
            $table->json('facilities')->nullable();
            $table->json('photos')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['room_type_id', 'room_status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rooms');
    }
};
