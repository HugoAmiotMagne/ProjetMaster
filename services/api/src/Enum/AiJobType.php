<?php

declare(strict_types=1);

namespace App\Enum;

enum AiJobType: string
{
    case Photo = 'photo';
    case Voice = 'voice';
}
