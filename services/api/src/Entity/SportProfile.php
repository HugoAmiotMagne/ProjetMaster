<?php

declare(strict_types=1);

namespace App\Entity;

use App\Enum\ActivityLevel;
use App\Enum\Goal;
use App\Enum\Sex;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Attribute\Groups;

/** Profil sportif : données de santé, soumises au consentement de l'utilisateur. */
#[ORM\Entity]
class SportProfile
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\OneToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(nullable: false, unique: true, onDelete: 'CASCADE')]
    public User $user;

    #[ORM\Column(type: Types::DATE_IMMUTABLE)]
    #[Groups(['profile:read'])]
    public \DateTimeImmutable $birthDate;

    #[ORM\Column(enumType: Sex::class)]
    #[Groups(['profile:read'])]
    public Sex $sex = Sex::Male;

    #[ORM\Column]
    #[Groups(['profile:read'])]
    public float $heightCm = 0;

    #[ORM\Column]
    #[Groups(['profile:read'])]
    public float $weightKg = 0;

    #[ORM\Column(enumType: ActivityLevel::class)]
    #[Groups(['profile:read'])]
    public ActivityLevel $activityLevel = ActivityLevel::Moderate;

    #[ORM\Column(enumType: Goal::class)]
    #[Groups(['profile:read'])]
    public Goal $goal = Goal::Maintain;

    #[ORM\Column]
    #[Groups(['profile:read'])]
    public bool $vegetarian = false;

    #[ORM\Column]
    #[Groups(['profile:read'])]
    public bool $vegan = false;

    #[ORM\Column]
    #[Groups(['profile:read'])]
    public bool $glutenFree = false;

    #[ORM\Column]
    #[Groups(['profile:read'])]
    public bool $lactoseFree = false;

    /** @var list<string> */
    #[ORM\Column]
    #[Groups(['profile:read'])]
    public array $allergies = [];

    // Valeurs calculées par NutritionCalculator.
    #[ORM\Column]
    #[Groups(['profile:read'])]
    public int $bmr = 0;

    #[ORM\Column]
    #[Groups(['profile:read'])]
    public int $tdee = 0;

    #[ORM\Column]
    #[Groups(['profile:read'])]
    public int $targetCalories = 0;

    #[ORM\Column]
    #[Groups(['profile:read'])]
    public int $targetProteinG = 0;

    #[ORM\Column]
    #[Groups(['profile:read'])]
    public int $targetCarbsG = 0;

    #[ORM\Column]
    #[Groups(['profile:read'])]
    public int $targetFatG = 0;

    public function getId(): ?int
    {
        return $this->id;
    }
}
