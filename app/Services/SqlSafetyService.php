<?php

namespace App\Services;

class SqlSafetyService
{
    public function validateReadOnly(string $sql): array
    {
        $trimmed = ltrim($sql);
        $lower = strtolower($trimmed);

        $reasons = [];

        if (str_contains($trimmed, ';')) {
            $reasons[] = 'Multiple statements are not allowed.';
        }

        if (!(str_starts_with($lower, 'select') || str_starts_with($lower, 'with'))) {
            $reasons[] = 'Only SELECT queries are allowed.';
        }

        $blockedKeywords = [
            'insert',
            'update',
            'delete',
            'drop',
            'alter',
            'create',
            'truncate',
            'replace',
            'rename',
            'grant',
            'revoke',
            'call',
            'execute',
            'load_file',
            'outfile',
            'infile',
        ];

        foreach ($blockedKeywords as $kw) {
            if (preg_match('/\b'.preg_quote($kw, '/').'\b/i', $sql)) {
                $reasons[] = "Keyword not allowed: {$kw}.";
            }
        }

        return [
            'allowed' => count($reasons) === 0,
            'reasons' => $reasons,
        ];
    }

    public function enforceLimit(string $sql, int $maxRows): string
    {
        $maxRows = max(1, $maxRows);
        $normalized = rtrim($sql);

        if (!preg_match('/\blimit\b/i', $normalized)) {
            return $normalized." LIMIT {$maxRows}";
        }

        $updated = preg_replace_callback(
            '/\blimit\s+(\d+)(\s*(,\s*(\d+))?)?/i',
            function (array $m) use ($maxRows) {
                if (isset($m[4]) && is_numeric($m[4])) {
                    $offset = (int) $m[1];
                    $count = min((int) $m[4], $maxRows);
                    return "LIMIT {$offset}, {$count}";
                }

                $count = min((int) $m[1], $maxRows);
                return "LIMIT {$count}";
            },
            $normalized,
            1,
        );

        return $updated ?? $normalized;
    }
}

