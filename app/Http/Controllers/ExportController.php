<?php

namespace App\Http\Controllers;

use App\Models\QueryRun;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExportController extends Controller
{
    public function csv(Request $request, QueryRun $queryRun): StreamedResponse
    {
        abort_unless($queryRun->user_id === $request->user()->id, 404);

        $columns = $queryRun->result_columns ?? [];
        $rows = $queryRun->result_rows ?? [];

        $filename = "query-run-{$queryRun->id}.csv";

        return response()->streamDownload(function () use ($columns, $rows) {
            $out = fopen('php://output', 'w');

            $headers = array_map(fn ($c) => $c['name'] ?? '', $columns);
            fputcsv($out, $headers);

            foreach ($rows as $row) {
                $line = [];
                foreach ($headers as $h) {
                    $line[] = $row[$h] ?? null;
                }
                fputcsv($out, $line);
            }

            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function pdf(Request $request, QueryRun $queryRun)
    {
        abort_unless($queryRun->user_id === $request->user()->id, 404);

        $pdf = Pdf::loadView('exports.query-run', [
            'queryRun' => $queryRun,
        ])->setPaper('a4', 'portrait');

        return $pdf->download("query-run-{$queryRun->id}.pdf");
    }
}
