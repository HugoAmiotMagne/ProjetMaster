<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\SportProfile;
use App\Enum\Sex;

/**
 * Besoins caloriques et macros cibles.
 * Valeurs indicatives : elles ne remplacent pas un avis médical.
 */
final class NutritionCalculator
{
    private const FAT_CALORIE_SHARE = 0.25;
    private const KCAL_PER_G_PROTEIN = 4;
    private const KCAL_PER_G_CARBS = 4;
    private const KCAL_PER_G_FAT = 9;

    /** Métabolisme de base selon Mifflin-St Jeor. */
    public function bmr(Sex $sex, float $weightKg, float $heightCm, int $age): float
    {
        $base = 10 * $weightKg + 6.25 * $heightCm - 5 * $age;

        return Sex::Male === $sex ? $base + 5 : $base - 161;
    }

    public function age(\DateTimeImmutable $birthDate, ?\DateTimeImmutable $today = null): int
    {
        return $birthDate->diff($today ?? new \DateTimeImmutable('today'))->y;
    }

    /** Calcule et renseigne les champs dérivés du profil. */
    public function apply(SportProfile $profile, ?\DateTimeImmutable $today = null): void
    {
        $bmr = $this->bmr($profile->sex, $profile->weightKg, $profile->heightCm, $this->age($profile->birthDate, $today));
        $tdee = $bmr * $profile->activityLevel->factor();
        $target = $tdee * $profile->goal->calorieFactor();

        $protein = $profile->weightKg * $profile->goal->proteinPerKg();
        $fat = $target * self::FAT_CALORIE_SHARE / self::KCAL_PER_G_FAT;
        $carbs = max(0.0, ($target - $protein * self::KCAL_PER_G_PROTEIN - $fat * self::KCAL_PER_G_FAT) / self::KCAL_PER_G_CARBS);

        $profile->bmr = (int) round($bmr);
        $profile->tdee = (int) round($tdee);
        $profile->targetCalories = (int) round($target);
        $profile->targetProteinG = (int) round($protein);
        $profile->targetFatG = (int) round($fat);
        $profile->targetCarbsG = (int) round($carbs);
    }
}
