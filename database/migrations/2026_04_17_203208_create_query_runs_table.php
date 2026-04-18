<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('query_runs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('db_connection_id')->constrained('db_connections')->cascadeOnDelete();
            $table->text('prompt');
            $table->longText('sql');
            $table->string('status')->default('created');
            $table->unsignedInteger('duration_ms')->nullable();
            $table->unsignedInteger('row_count')->nullable();
            $table->boolean('truncated')->default(false);
            $table->json('result_columns')->nullable();
            $table->json('result_rows')->nullable();
            $table->text('error_message')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('query_runs');
    }
};
