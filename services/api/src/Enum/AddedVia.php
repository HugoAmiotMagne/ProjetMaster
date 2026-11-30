<?php

declare(strict_types=1);

namespace App\Enum;

enum AddedVia: string
{
    case Manual = 'manual';
    case Photo = 'photo';
    case Voice = 'voice';
    case Barcode = 'barcode';
    case Shopping = 'shopping';
}
