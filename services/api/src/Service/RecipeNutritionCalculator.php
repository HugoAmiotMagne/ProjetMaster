<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\Recipe;

/** Calories et macros par portion, à partir des grammages des ingrédients. */
final class RecipeNutritionCalculator
{
    public function apply(Recipe $recipe): void
    {
        $kcal = $protein = $carbs = $fat = 0.0;
        foreach ($recipe->getIngredients() as $line) {
            $ingredient = $line->ingredient;
            if (null === $ingredient) {
                continue;
            }
            $ratio = $line->grams / 100;
            $kcal += $ingredient->kcalPer100g * $ratio;
            $protein += $ingredient->proteinPer100g * $ratio;
            $carbs += $ingredient->carbsPer100g * $ratio;
            $fat += $ingredient->fatPer100g * $ratio;
        }

        $servings = max(1, $recipe->servings);
        $recipe->kcalPerServing = round($kcal / $servings, 1);
        $recipe->proteinPerServing = round($protein / $servings, 1);
        $recipe->carbsPerServing = round($carbs / $servings, 1);
        $recipe->fatPerServing = round($fat / $servings, 1);
    }
}
