<?php

namespace App\Services;

use OpenAI\Laravel\Facades\OpenAI;

class OpenAiSqlService
{
    public function generate(string $prompt, array $schemaSnapshot): array
    {
        $schemaJson = json_encode($schemaSnapshot, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        $response = OpenAI::chat()->create([
            'model' => config('ai-sql.openai_model', 'gpt-4o-mini'),
            'messages' => [
                [
                    'role' => 'system',
                    'content' => implode("\n", [
                        'You translate user questions into a single MySQL SELECT query.',
                        'Return JSON only with keys: sql, explanation.',
                        'Rules:',
                        '- Produce exactly one statement.',
                        '- SELECT-only (WITH ... SELECT is allowed).',
                        '- Do not use semicolons.',
                        '- Prefer explicit column names over * when reasonable.',
                        '- Use table and column names from the schema.',
                    ]),
                ],
                [
                    'role' => 'user',
                    'content' => implode("\n\n", [
                        "Schema (JSON):\n{$schemaJson}",
                        "Question:\n{$prompt}",
                    ]),
                ],
            ],
            'temperature' => 0.1,
        ]);

        $content = $response->choices[0]->message->content ?? '';
        $parsed = $this->parseJson($content);

        return [
            'sql' => (string) ($parsed['sql'] ?? ''),
            'explanation' => (string) ($parsed['explanation'] ?? ''),
        ];
    }

    private function parseJson(string $content): array
    {
        $decoded = json_decode($content, true);
        if (is_array($decoded)) {
            return $decoded;
        }

        if (preg_match('/\{[\s\S]*\}/', $content, $m)) {
            $decoded = json_decode($m[0], true);
            if (is_array($decoded)) {
                return $decoded;
            }
        }

        return [];
    }
}
