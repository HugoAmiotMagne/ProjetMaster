<?php

declare(strict_types=1);

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final class RegisterInput
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Email]
        #[Assert\Length(max: 180)]
        public readonly string $email = '',

        #[Assert\NotBlank]
        #[Assert\Length(min: 10, max: 128, minMessage: 'Le mot de passe doit contenir au moins {{ limit }} caractères.')]
        #[Assert\NotCompromisedPassword(skipOnError: true)]
        public readonly string $password = '',

        #[Assert\NotBlank]
        #[Assert\Length(min: 2, max: 80)]
        public readonly string $displayName = '',
    ) {
    }
}
