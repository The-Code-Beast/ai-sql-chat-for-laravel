<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('charts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('query_run_id')->constrained('query_runs')->cascadeOnDelete();
            $table->string('name');
            $table->string('type');
            $table->json('config');
            $table->timestamps();

            $table->index(['user_id', 'query_run_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('charts');
    }
};
