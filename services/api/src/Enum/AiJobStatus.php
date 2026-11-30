<?php

declare(strict_types=1);

namespace App\Enum;

enum AiJobStatus: string
{
    case Pending = 'pending';
    case Done = 'done';
    case Failed = 'failed';
}
