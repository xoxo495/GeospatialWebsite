<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('beritaTerkini', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->string('image_berita');
            // baru
            $table->foreignId('location_id')->nullable()->constrained('locations')->onDelete('cascade');
            $table->string('location_name')->nullable();
            $table->string('judul_berita_id');
            $table->string('judul_berita_en');
            $table->text('deskripsi_berita_id');
            $table->text('deskripsi_berita_en')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('beritaTerkini');
    }
};
