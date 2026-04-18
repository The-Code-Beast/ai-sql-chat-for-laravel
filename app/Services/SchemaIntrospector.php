<?php

namespace App\Services;

use Illuminate\Database\Connection;

class SchemaIntrospector
{
    public function snapshot(Connection $connection, string $database, int $maxTables = 80): array
    {
        $maxTables = max(1, min($maxTables, 200));

        $tables = $connection->select(
            "SELECT table_name AS name FROM information_schema.tables WHERE table_schema = ? ORDER BY table_name LIMIT {$maxTables}",
            [$database],
        );

        $tableNames = array_map(fn ($t) => $t->name, $tables);

        $columns = [];
        if (count($tableNames) > 0) {
            $placeholders = implode(',', array_fill(0, count($tableNames), '?'));
            $params = array_merge([$database], $tableNames);

            $columns = $connection->select(
                "SELECT table_name AS table_name, column_name AS name, data_type AS type
                 FROM information_schema.columns
                 WHERE table_schema = ? AND table_name IN ({$placeholders})
                 ORDER BY table_name, ordinal_position",
                $params,
            );
        }

        $columnsByTable = [];
        foreach ($columns as $col) {
            $columnsByTable[$col->table_name][] = [
                'name' => $col->name,
                'type' => $col->type,
            ];
        }

        $snapshotTables = [];
        foreach ($tableNames as $tableName) {
            $snapshotTables[] = [
                'name' => $tableName,
                'columns' => $columnsByTable[$tableName] ?? [],
            ];
        }

        return [
            'dialect' => 'mysql',
            'database' => $database,
            'tables' => $snapshotTables,
        ];
    }
}
