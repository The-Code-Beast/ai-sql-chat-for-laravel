<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Query Run {{ $queryRun->id }}</title>
        <style>
            body { font-family: DejaVu Sans, sans-serif; font-size: 12px; color: #111827; }
            h1 { font-size: 16px; margin: 0 0 10px; }
            pre { background: #f3f4f6; padding: 10px; font-size: 10px; white-space: pre-wrap; }
            table { width: 100%; border-collapse: collapse; margin-top: 12px; }
            th, td { border: 1px solid #e5e7eb; padding: 6px; vertical-align: top; }
            th { background: #f9fafb; font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; }
            .meta { margin-top: 6px; color: #374151; }
        </style>
    </head>
    <body>
        <h1>Query Run {{ $queryRun->id }}</h1>

        <div class="meta">
            <div>Status: {{ $queryRun->status }}</div>
            <div>Rows: {{ $queryRun->row_count ?? count($queryRun->result_rows ?? []) }}</div>
            <div>Time: {{ $queryRun->duration_ms ?? '—' }} ms</div>
            <div>Created: {{ optional($queryRun->created_at)->toDateTimeString() }}</div>
        </div>

        <h2 style="font-size: 12px; margin: 14px 0 6px;">SQL</h2>
        <pre>{{ $queryRun->sql }}</pre>

        @php
            $columns = $queryRun->result_columns ?? [];
            $rows = $queryRun->result_rows ?? [];
            $headers = array_map(fn ($c) => $c['name'] ?? '', $columns);
        @endphp

        <h2 style="font-size: 12px; margin: 14px 0 6px;">Results</h2>
        @if (count($rows) === 0)
            <div>No rows returned.</div>
        @else
            <table>
                <thead>
                    <tr>
                        @foreach ($headers as $h)
                            <th>{{ $h }}</th>
                        @endforeach
                    </tr>
                </thead>
                <tbody>
                    @foreach ($rows as $row)
                        <tr>
                            @foreach ($headers as $h)
                                <td>{{ is_scalar($row[$h] ?? null) ? (string) ($row[$h] ?? '') : json_encode($row[$h] ?? null) }}</td>
                            @endforeach
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @endif
    </body>
</html>

