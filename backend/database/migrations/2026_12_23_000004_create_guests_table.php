<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('guests', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150)->index();
            $table->string('email', 150)->nullable()->index();
            $table->string('phone', 30)->index();
            $table->string('identity_type', 30)->nullable();
            $table->string('identity_number', 60)->nullable()->index();
            $table->text('address')->nullable();
            $table->string('nationality', 80)->default('Indonesia');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('guests');
    }
};
