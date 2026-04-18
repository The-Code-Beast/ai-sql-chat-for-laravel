<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Model;

class QueryRun extends Model
{
    protected $fillable = [
        'user_id',
        'db_connection_id',
        'prompt',
        'sql',
        'status',
        'duration_ms',
        'row_count',
        'truncated',
        'result_columns',
        'result_rows',
        'error_message',
    ];

    protected $casts = [
        'duration_ms' => 'integer',
        'row_count' => 'integer',
        'truncated' => 'boolean',
        'result_columns' => 'array',
        'result_rows' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function dbConnection(): BelongsTo
    {
        return $this->belongsTo(DbConnection::class);
    }

    public function charts(): HasMany
    {
        return $this->hasMany(Chart::class);
    }
}
