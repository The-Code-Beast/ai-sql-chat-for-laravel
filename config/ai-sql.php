<?php

return [
    'openai_model' => env('AI_SQL_OPENAI_MODEL', 'gpt-4o-mini'),
    'max_rows' => (int) env('AI_SQL_MAX_ROWS', 500),
    'timeout_ms' => (int) env('AI_SQL_TIMEOUT_MS', 8000),
];

