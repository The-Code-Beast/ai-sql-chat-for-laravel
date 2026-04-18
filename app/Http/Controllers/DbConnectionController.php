<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\DbConnection;
use App\Services\AuditService;
use App\Services\DynamicDatabaseConnectionFactory;
use App\Services\SchemaIntrospector;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;

class DbConnectionController extends Controller
{
    public function index(Request $request)
    {
        return Inertia::render('Connections/Index', [
            'connections' => $request->user()
                ->dbConnections()
                ->orderBy('name')
                ->get()
                ->map(fn (DbConnection $c) => [
                    'id' => $c->id,
                    'name' => $c->name,
                    'driver' => $c->driver,
                    'host' => $c->host,
                    'port' => $c->port,
                    'database' => $c->database,
                    'username' => $c->username,
                    'last_tested_at' => optional($c->last_tested_at)->toIso8601String(),
                    'has_schema' => is_array($c->schema_snapshot) && count($c->schema_snapshot) > 0,
                ]),
        ]);
    }

    public function create()
    {
        return Inertia::render('Connections/Form', [
            'connection' => null,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validateConnection($request);

        DbConnection::create([
            'user_id' => $request->user()->id,
            ...$validated,
        ]);

        return Redirect::route('connections.index')->with('success', 'Connection saved.');
    }

    public function edit(Request $request, DbConnection $dbConnection)
    {
        $this->authorizeOwned($request, $dbConnection);

        return Inertia::render('Connections/Form', [
            'connection' => [
                'id' => $dbConnection->id,
                'name' => $dbConnection->name,
                'driver' => $dbConnection->driver,
                'host' => $dbConnection->host,
                'port' => $dbConnection->port,
                'database' => $dbConnection->database,
                'username' => $dbConnection->username,
                'password' => '',
                'last_tested_at' => optional($dbConnection->last_tested_at)->toIso8601String(),
                'schema_snapshot' => $dbConnection->schema_snapshot,
            ],
        ]);
    }

    public function update(Request $request, DbConnection $dbConnection)
    {
        $this->authorizeOwned($request, $dbConnection);

        $validated = $this->validateConnection($request);
        if (($validated['password'] ?? '') === '') {
            unset($validated['password']);
        }

        $dbConnection->update($validated);

        return Redirect::route('connections.index')->with('success', 'Connection saved.');
    }

    public function destroy(Request $request, DbConnection $dbConnection)
    {
        $this->authorizeOwned($request, $dbConnection);
        $dbConnection->delete();

        return Redirect::route('connections.index')->with('success', 'Connection deleted.');
    }

    public function test(
        Request $request,
        DbConnection $dbConnection,
        DynamicDatabaseConnectionFactory $factory,
        SchemaIntrospector $introspector,
        AuditService $auditService,
    ) {
        $this->authorizeOwned($request, $dbConnection);

        $connection = $factory->connection($dbConnection);
        $connection->select('SELECT 1');

        $snapshot = $introspector->snapshot($connection, $dbConnection->database);
        $dbConnection->forceFill([
            'schema_snapshot' => $snapshot,
            'last_tested_at' => now(),
        ])->save();

        $auditService->log($request->user(), 'connection.tested', [
            'db_connection_id' => $dbConnection->id,
        ]);

        return response()->json([
            'ok' => true,
            'schema_snapshot' => $snapshot,
        ]);
    }

    private function validateConnection(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'driver' => ['required', 'in:mysql'],
            'host' => ['required', 'string', 'max:255'],
            'port' => ['required', 'integer', 'min:1', 'max:65535'],
            'database' => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:255'],
            'password' => ['nullable', 'string', 'max:2048'],
        ]);
    }

    private function authorizeOwned(Request $request, DbConnection $dbConnection): void
    {
        abort_unless($dbConnection->user_id === $request->user()->id, 404);
    }
}
