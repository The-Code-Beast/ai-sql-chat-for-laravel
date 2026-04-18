<?php

namespace App\Services;

use App\Models\AuditEvent;
use App\Models\User;

class AuditService
{
    public function log(?User $user, string $type, array $meta = []): void
    {
        AuditEvent::create([
            'user_id' => $user?->id,
            'type' => $type,
            'meta' => $meta,
        ]);
    }
}

