<?php

namespace App\Services;

use App\Models\DbConnection;
use Illuminate\Support\Str;

class QueryRunner
{
    public function __construct(
        private readonly DynamicDatabaseConnectionFactory $connectionFactory,
        private readonly SqlSafetyService $sqlSafetyService,
    ) {
    }

    public function run(DbConnection $dbConnection, string $sql, int $maxRows = 500, int $timeoutMs = 8000): array
    {
        $sql = $this->sqlSafetyService->enforceLimit($sql, $maxRows);
        $connection = $this->connectionFactory->connection($dbConnection);

        try {
            $timeoutMs = max(100, $timeoutMs);
            $connection->statement("SET SESSION MAX_EXECUTION_TIME = {$timeoutMs}");
        } catch (\Throwable) {
        }

        $start = microtime(true);
        $rows = $connection->select($sql);
        $durationMs = (int) round((microtime(true) - $start) * 1000);

        $arrayRows = array_map(fn ($r) => (array) $r, $rows);
        $columns = [];
        if (count($arrayRows) > 0) {
            $columns = array_map(
                fn ($name) => ['name' => $name],
                array_keys($arrayRows[0]),
            );
        }

        return [
            'columns' => $columns,
            'rows' => $arrayRows,
            'meta' => [
                'rowCount' => count($arrayRows),
                'truncated' => count($arrayRows) >= $maxRows,
                'durationMs' => $durationMs,
                'requestId' => (string) Str::uuid(),
            ],
        ];
    }
}
