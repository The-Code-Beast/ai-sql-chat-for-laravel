<?php

namespace App\Http\Controllers;

use App\Models\DbConnection;
use App\Models\QueryRun;
use App\Services\AuditService;
use App\Services\OpenAiSqlService;
use App\Services\QueryRunner;
use App\Services\SqlSafetyService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ChatController extends Controller
{
    public function index(Request $request)
    {
        $connections = $request->user()->dbConnections()->orderBy('name')->get();

        return Inertia::render('Chat/Index', [
            'connections' => $connections->map(fn (DbConnection $c) => [
                'id' => $c->id,
                'name' => $c->name,
                'has_schema' => is_array($c->schema_snapshot) && count($c->schema_snapshot) > 0,
            ]),
            'initial' => [
                'connectionId' => $request->query('connectionId'),
                'prompt' => $request->query('prompt'),
                'sql' => $request->query('sql'),
            ],
        ]);
    }

    public function generateSql(
        Request $request,
        OpenAiSqlService $openAiSqlService,
        SqlSafetyService $sqlSafetyService,
        AuditService $auditService,
    ) {
        $validated = $request->validate([
            'connectionId' => ['required', 'integer'],
            'prompt' => ['required', 'string', 'max:5000'],
        ]);

        $dbConnection = DbConnection::query()
            ->whereKey($validated['connectionId'])
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $schemaSnapshot = $dbConnection->schema_snapshot;
        if (!is_array($schemaSnapshot) || count($schemaSnapshot) === 0) {
            return response()->json([
                'message' => 'Connection has no schema snapshot. Run “Test connection” first.',
            ], 422);
        }

        $generated = $openAiSqlService->generate($validated['prompt'], $schemaSnapshot);
        $sql = trim($generated['sql'] ?? '');

        $safety = $sqlSafetyService->validateReadOnly($sql);
        $classification = $safety['allowed'] ? 'safe' : 'blocked';

        $auditService->log($request->user(), 'ai.sql_generated', [
            'db_connection_id' => $dbConnection->id,
            'classification' => $classification,
        ]);

        return response()->json([
            'sql' => $sql,
            'dialect' => 'mysql',
            'explanation' => (string) ($generated['explanation'] ?? ''),
            'safety' => [
                'classification' => $classification,
                'reasons' => $safety['reasons'],
            ],
        ]);
    }

    public function execute(
        Request $request,
        SqlSafetyService $sqlSafetyService,
        QueryRunner $queryRunner,
        AuditService $auditService,
    ) {
        $validated = $request->validate([
            'connectionId' => ['required', 'integer'],
            'prompt' => ['nullable', 'string', 'max:5000'],
            'sql' => ['required', 'string', 'max:20000'],
            'approved' => ['required', 'accepted'],
        ]);

        $dbConnection = DbConnection::query()
            ->whereKey($validated['connectionId'])
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $sql = trim($validated['sql']);
        $safety = $sqlSafetyService->validateReadOnly($sql);
        if (!$safety['allowed']) {
            return response()->json([
                'message' => 'SQL was blocked by policy.',
                'reasons' => $safety['reasons'],
            ], 422);
        }

        $queryRun = QueryRun::create([
            'user_id' => $request->user()->id,
            'db_connection_id' => $dbConnection->id,
            'prompt' => (string) ($validated['prompt'] ?? ''),
            'sql' => $sql,
            'status' => 'running',
        ]);

        try {
            $result = $queryRunner->run(
                $dbConnection,
                $sql,
                config('ai-sql.max_rows', 500),
                config('ai-sql.timeout_ms', 8000),
            );

            $queryRun->forceFill([
                'status' => 'succeeded',
                'duration_ms' => $result['meta']['durationMs'] ?? null,
                'row_count' => $result['meta']['rowCount'] ?? null,
                'truncated' => $result['meta']['truncated'] ?? false,
                'result_columns' => $result['columns'] ?? [],
                'result_rows' => $result['rows'] ?? [],
            ])->save();

            $auditService->log($request->user(), 'query.executed', [
                'db_connection_id' => $dbConnection->id,
                'query_run_id' => $queryRun->id,
            ]);
        } catch (\Throwable $e) {
            $queryRun->forceFill([
                'status' => 'failed',
                'error_message' => $e->getMessage(),
            ])->save();

            $auditService->log($request->user(), 'query.failed', [
                'db_connection_id' => $dbConnection->id,
                'query_run_id' => $queryRun->id,
            ]);

            throw $e;
        }

        return response()->json([
            'queryRunId' => (string) $queryRun->id,
            'columns' => $queryRun->result_columns ?? [],
            'rows' => $queryRun->result_rows ?? [],
            'meta' => [
                'rowCount' => $queryRun->row_count,
                'truncated' => $queryRun->truncated,
                'durationMs' => $queryRun->duration_ms,
            ],
        ]);
    }

    public function show(Request $request, QueryRun $queryRun)
    {
        abort_unless($queryRun->user_id === $request->user()->id, 404);

        return Inertia::render('Explore/Show', [
            'queryRun' => [
                'id' => $queryRun->id,
                'db_connection_id' => $queryRun->db_connection_id,
                'prompt' => $queryRun->prompt,
                'sql' => $queryRun->sql,
                'status' => $queryRun->status,
                'duration_ms' => $queryRun->duration_ms,
                'row_count' => $queryRun->row_count,
                'truncated' => $queryRun->truncated,
                'columns' => $queryRun->result_columns ?? [],
                'rows' => $queryRun->result_rows ?? [],
            ],
        ]);
    }
}
