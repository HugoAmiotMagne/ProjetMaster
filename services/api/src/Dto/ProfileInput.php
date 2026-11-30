<?php

declare(strict_types=1);

namespace App\Dto;

use App\Enum\ActivityLevel;
use App\Enum\Goal;
use App\Enum\Sex;
use Symfony\Component\Validator\Constraints as Assert;

final class ProfileInput
{
    /** @param list<string> $allergies */
    public function __construct(
        // 15 ans : âge du consentement numérique en France.
        #[Assert\NotNull]
        #[Assert\LessThanOrEqual('-15 years', message: 'Vous devez avoir au moins 15 ans.')]
        #[Assert\GreaterThan('-110 years')]
        public readonly ?\DateTimeImmutable $birthDate = null,

        #[Assert\NotNull]
        public readonly ?Sex $sex = null,

        #[Assert\Range(min: 100, max: 250)]
        public readonly float $heightCm = 0,

        #[Assert\Range(min: 30, max: 300)]
        public readonly float $weightKg = 0,

        #[Assert\NotNull]
        public readonly ?ActivityLevel $activityLevel = null,

        #[Assert\NotNull]
        public readonly ?Goal $goal = null,

        public readonly bool $vegetarian = false,
        public readonly bool $vegan = false,
        public readonly bool $glutenFree = false,
        public readonly bool $lactoseFree = false,

        #[Assert\Count(max: 20)]
        #[Assert\All([new Assert\Type('string'), new Assert\Length(min: 2, max: 60)])]
        public readonly array $allergies = [],

        // Le poids et les allergies sont des données de santé : consentement explicite requis.
        #[Assert\IsTrue(message: 'Le consentement au traitement des données de santé est requis.')]
        public readonly bool $healthDataConsent = false,
    ) {
    }
}
