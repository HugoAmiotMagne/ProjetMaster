<?php

declare(strict_types=1);

namespace App\Tests\Unit;

use App\Entity\SportProfile;
use App\Enum\ActivityLevel;
use App\Enum\Goal;
use App\Enum\Sex;
use App\Service\NutritionCalculator;
use PHPUnit\Framework\TestCase;

final class NutritionCalculatorTest extends TestCase
{
    public function testMifflinStJeor(): void
    {
        $calculator = new NutritionCalculator();

        // 10 × 80 + 6,25 × 180 − 5 × 30 + 5 = 1780
        self::assertSame(1780.0, $calculator->bmr(Sex::Male, 80, 180, 30));
        // 10 × 60 + 6,25 × 165 − 5 × 25 − 161 = 1345,25
        self::assertSame(1345.25, $calculator->bmr(Sex::Female, 60, 165, 25));
    }

    public function testTargetsForCut(): void
    {
        $profile = new SportProfile();
        $profile->birthDate = new \DateTimeImmutable('1996-06-01');
        $profile->sex = Sex::Male;
        $profile->weightKg = 80;
        $profile->heightCm = 180;
        $profile->activityLevel = ActivityLevel::Moderate;
        $profile->goal = Goal::Cut;

        (new NutritionCalculator())->apply($profile, new \DateTimeImmutable('2026-11-16'));

        self::assertSame(1780, $profile->bmr);
        self::assertSame(2759, $profile->tdee);            // 1780 × 1,55
        self::assertSame(2345, $profile->targetCalories);  // −15 %
        self::assertSame(176, $profile->targetProteinG);   // 2,2 g/kg
        self::assertSame(65, $profile->targetFatG);        // 25 % des calories
        self::assertSame(264, $profile->targetCarbsG);     // le reste
    }

    public function testAgeUsesBirthday(): void
    {
        $calculator = new NutritionCalculator();
        $birth = new \DateTimeImmutable('2000-11-17');

        self::assertSame(25, $calculator->age($birth, new \DateTimeImmutable('2026-11-16')));
        self::assertSame(26, $calculator->age($birth, new \DateTimeImmutable('2026-11-17')));
    }
}
