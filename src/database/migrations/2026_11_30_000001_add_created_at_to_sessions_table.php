<?php

/** Database migration 2026 11 30 000001 add created at to sessions table. */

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
        if (Schema::hasColumn('sessions', 'created_at')) {
            return;
        }

        if (Schema::getConnection()->getDriverName() === 'sqlite') {
            // SQLite cannot add a column with a non-constant default, and session
            // rows are disposable, so rebuild the empty-or-stale table.
            Schema::dropIfExists('sessions');

            Schema::create('sessions', function (Blueprint $table) {
                $table->string('id')->primary();
                $table->foreignId('user_id')->nullable()->index();
                $table->string('ip_address', 45)->nullable();
                $table->text('user_agent')->nullable();
                $table->longText('payload');
                $table->integer('last_activity')->index();
                $table->timestamp('created_at')->useCurrent();
            });

            return;
        }

        Schema::table('sessions', function (Blueprint $table) {
            $table->timestamp('created_at')->nullable()->useCurrent();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (! Schema::hasColumn('sessions', 'created_at')) {
            return;
        }

        Schema::table('sessions', function (Blueprint $table) {
            $table->dropColumn('created_at');
        });
    }
};
