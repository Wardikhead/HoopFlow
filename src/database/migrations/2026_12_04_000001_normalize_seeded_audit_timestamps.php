<?php

/** Database migration 2026 12 04 000001 normalize seeded audit timestamps. */

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * The seeders wrote league wall-clock times straight into the UTC
     * timestamp column. Convert those rows so audit timestamps can be
     * rendered in the league timezone without shifting the seeded timeline.
     */
    public function up(): void
    {
        $timezone = (string) config('hoopflow.timezone', 'Asia/Manila');

        $prototype = DB::table('audit_logs')
            ->where('user_agent', 'PrototypeSeeder')
            ->get(['id', 'created_at']);

        foreach ($prototype as $row) {
            DB::table('audit_logs')->where('id', $row->id)->update([
                'created_at' => Carbon::parse($row->created_at, $timezone)->utc()->toDateTimeString(),
            ]);
        }

        $demo = [
            ['tournament.create', '2026-06-28 09:00:00'],
            ['tournament.create', '2026-09-28 09:00:00'],
            ['tournament.create', '2026-10-12 09:00:00'],
            ['tournament.create', '2026-10-15 09:00:00'],
            ['team.approve', '2026-10-25 10:00:00'],
            ['payment.verify', '2026-10-25 10:15:00'],
            ['team.register', '2026-10-28 09:00:00'],
            ['payment.submit', '2026-10-29 14:00:00'],
            ['team.reject', '2026-11-03 10:00:00'],
        ];

        foreach ($demo as [$action, $createdAt]) {
            $rows = DB::table('audit_logs')
                ->whereNull('user_agent')
                ->where('action', $action)
                ->where('created_at', $createdAt)
                ->get(['id', 'created_at']);

            foreach ($rows as $row) {
                DB::table('audit_logs')->where('id', $row->id)->update([
                    'created_at' => Carbon::parse($row->created_at, $timezone)->utc()->toDateTimeString(),
                ]);
            }
        }
    }

    /**
     * Down.
     *
     * @return void Nothing.
     */
    public function down(): void
    {
        // one-time data correction; not reversible
    }
};
