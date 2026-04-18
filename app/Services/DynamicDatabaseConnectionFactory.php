<?php

namespace App\Services;

use App\Models\DbConnection;
use Illuminate\Database\Connection;
use Illuminate\Support\Facades\DB;

class DynamicDatabaseConnectionFactory
{
    public function connection(DbConnection $dbConnection): Connection
    {
        $name = $this->connectionName($dbConnection);

        config([
            "database.connections.{$name}" => [
                'driver' => $dbConnection->driver,
                'host' => $dbConnection->host,
                'port' => $dbConnection->port,
                'database' => $dbConnection->database,
                'username' => $dbConnection->username,
                'password' => $dbConnection->password,
                'charset' => 'utf8mb4',
                'collation' => 'utf8mb4_unicode_ci',
                'prefix' => '',
                'strict' => true,
                'engine' => null,
                'options' => extension_loaded('pdo_mysql') ? array_filter([
                    \PDO::ATTR_TIMEOUT => 5,
                ]) : [],
            ],
        ]);

        DB::purge($name);

        return DB::connection($name);
    }

    public function connectionName(DbConnection $dbConnection): string
    {
        return "target_{$dbConnection->id}";
    }
}
