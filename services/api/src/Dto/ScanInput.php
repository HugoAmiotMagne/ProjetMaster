<?php

declare(strict_types=1);

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final class ScanInput
{
    public function __construct(
        #[Assert\Regex('/^\d{8,14}$/', message: 'Code-barres invalide.')]
        public readonly string $barcode = '',
    ) {
    }
}
