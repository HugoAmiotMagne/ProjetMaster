<?php

declare(strict_types=1);

namespace App\Enum;

enum Goal: string
{
    case Bulk = 'bulk';
    case Cut = 'cut';
    case Maintain = 'maintain';
    case Endurance = 'endurance';

    /** Ajustement appliqué au besoin calorique journalier. */
    public function calorieFactor(): float
    {
        return match ($this) {
            self::Bulk => 1.10,
            self::Cut => 0.85,
            self::Maintain => 1.0,
            self::Endurance => 1.05,
        };
    }

    /** Protéines visées, en grammes par kilo de poids de corps. */
    public function proteinPerKg(): float
    {
        return match ($this) {
            self::Bulk => 2.0,
            self::Cut => 2.2,
            self::Maintain => 1.6,
            self::Endurance => 1.4,
        };
    }
}
