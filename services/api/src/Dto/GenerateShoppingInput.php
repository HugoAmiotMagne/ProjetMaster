<?php

declare(strict_types=1);

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final class GenerateShoppingInput
{
    public function __construct(
        #[Assert\NotNull]
        public readonly ?\DateTimeImmutable $from = null,

        #[Assert\NotNull]
        #[Assert\GreaterThanOrEqual(propertyPath: 'from')]
        public readonly ?\DateTimeImmutable $to = null,
    ) {
    }
}
