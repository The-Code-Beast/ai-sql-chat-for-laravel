<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\DbConnectionController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\ExportController;
use App\Http\Controllers\HistoryController;
use App\Models\DbConnection;
use App\Models\QueryRun;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    $user = auth()->user();

    $connectionsCount = DbConnection::query()->where('user_id', $user->id)->count();
    $lastQueryRun = QueryRun::query()->where('user_id', $user->id)->latest()->first();

    return Inertia::render('Dashboard', [
        'stats' => [
            'connectionsCount' => $connectionsCount,
            'lastQueryRun' => $lastQueryRun ? [
                'id' => $lastQueryRun->id,
                'status' => $lastQueryRun->status,
                'row_count' => $lastQueryRun->row_count,
                'duration_ms' => $lastQueryRun->duration_ms,
                'created_at' => $lastQueryRun->created_at?->toIso8601String(),
            ] : null,
        ],
    ]);
})->middleware(['auth'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('/connections', [DbConnectionController::class, 'index'])->name('connections.index');
    Route::get('/connections/create', [DbConnectionController::class, 'create'])->name('connections.create');
    Route::post('/connections', [DbConnectionController::class, 'store'])->name('connections.store');
    Route::get('/connections/{dbConnection}/edit', [DbConnectionController::class, 'edit'])->name('connections.edit');
    Route::put('/connections/{dbConnection}', [DbConnectionController::class, 'update'])->name('connections.update');
    Route::delete('/connections/{dbConnection}', [DbConnectionController::class, 'destroy'])->name('connections.destroy');
    Route::post('/connections/{dbConnection}/test', [DbConnectionController::class, 'test'])->name('connections.test');

    Route::get('/chat', [ChatController::class, 'index'])->name('chat.index');
    Route::get('/explore/{queryRun}', [ChatController::class, 'show'])->name('explore.show');
    Route::get('/history', [HistoryController::class, 'index'])->name('history.index');

    Route::get('/exports/{queryRun}.csv', [ExportController::class, 'csv'])->name('exports.csv');
    Route::get('/exports/{queryRun}.pdf', [ExportController::class, 'pdf'])->name('exports.pdf');

    Route::prefix('api')->group(function () {
        Route::post('/ai/generate-sql', [ChatController::class, 'generateSql'])->name('api.ai.generate-sql');
        Route::post('/query/execute', [ChatController::class, 'execute'])->name('api.query.execute');
    });
});

require __DIR__.'/auth.php';
