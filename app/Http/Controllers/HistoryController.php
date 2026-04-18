<?php

namespace App\Http\Controllers;

use App\Models\QueryRun;
use Illuminate\Http\Request;
use Inertia\Inertia;

class HistoryController extends Controller
{
    public function index(Request $request)
    {
        $runs = QueryRun::query()
            ->where('user_id', $request->user()->id)
            ->latest()
            ->limit(50)
            ->get();

        return Inertia::render('History/Index', [
            'queryRuns' => $runs->map(fn (QueryRun $r) => [
                'id' => $r->id,
                'sql' => $r->sql,
                'status' => $r->status,
                'row_count' => $r->row_count,
                'duration_ms' => $r->duration_ms,
                'created_at' => $r->created_at?->toIso8601String(),
            ]),
        ]);
    }
}
