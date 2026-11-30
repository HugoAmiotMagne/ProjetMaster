<?php

declare(strict_types=1);

namespace App\Tests\Unit;

use App\Command\ImportCiqualCommand;
use App\Entity\FridgeItem;
use App\Entity\Ingredient;
use App\Entity\MealPlan;
use App\Entity\Recipe;
use App\Entity\RecipeIngredient;
use App\Service\OpenFoodFactsClient;
use App\Service\RecipeNutritionCalculator;
use App\Service\ShoppingListGenerator;
use App\Service\TextNormalizer;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\TestCase;

final class DomainServicesTest extends TestCase
{
    public function testRecipeNutritionPerServing(): void
    {
        $recipe = $this->recipe(2, [[$this->ingredient('Riz', 350, 8, 77, 1), 150], [$this->ingredient('Poulet', 110, 23, 0, 1.5), 300]]);

        (new RecipeNutritionCalculator())->apply($recipe);

        self::assertSame(427.5, $recipe->kcalPerServing);   // (525 + 330) / 2
        self::assertSame(40.5, $recipe->proteinPerServing); // (12 + 69) / 2
        self::assertSame(57.8, $recipe->carbsPerServing);
        self::assertSame(3.0, $recipe->fatPerServing);
    }

    public function testShoppingListSubtractsFridge(): void
    {
        $rice = $this->ingredient('Riz', 350, 8, 77, 1);
        $chicken = $this->ingredient('Poulet', 110, 23, 0, 1.5);
        $oil = $this->ingredient('Huile', 900, 0, 0, 100);

        $plan = new MealPlan();
        $plan->recipe = $this->recipe(2, [[$rice, 150], [$chicken, 300], [$oil, 10]]);
        $plan->servings = 4; // recette doublée

        $fridge = [$this->fridgeItem($rice, 100), $this->fridgeItem($rice, 50), $this->fridgeItem($oil, null)];

        $generator = new ShoppingListGenerator($this->createMock(EntityManagerInterface::class));
        $missing = [];
        foreach ($generator->missing([$plan], $fridge) as [$ingredient, $grams]) {
            $missing[$ingredient->name] = $grams;
        }

        // Riz : 300 nécessaires − 150 en stock ; poulet : 600 ; huile : quantité inconnue = disponible.
        self::assertSame(['Riz' => 150.0, 'Poulet' => 600.0], $missing);
    }

    public function testTextNormalizer(): void
    {
        self::assertSame('oeuf', TextNormalizer::normalize(' Œufs '));
        self::assertSame('blanc de poulet', TextNormalizer::normalize('Blancs de poulet'));
        self::assertSame('epinard', TextNormalizer::normalize('Épinards'));
        self::assertSame('riz', TextNormalizer::normalize('riz'));
    }

    public function testOpenFoodFactsNormalization(): void
    {
        $data = OpenFoodFactsClient::normalize([
            'product_name' => 'Pâte à tartiner',
            'brands' => 'Marque',
            'nutriscore_grade' => 'E',
            'nova_group' => 4,
            'ecoscore_grade' => 'unknown',
            'allergens_tags' => ['en:milk', 'en:nuts'],
            'additives_tags' => ['en:e322'],
            'product_quantity' => '400',
            'nutriments' => ['energy-kcal_100g' => 539, 'proteins_100g' => '6.3', 'salt_100g' => null],
        ]);

        self::assertSame('Pâte à tartiner', $data['name']);
        self::assertSame('e', $data['nutriScore']);
        self::assertSame(4, $data['novaGroup']);
        self::assertNull($data['ecoScore']);
        self::assertSame(['milk', 'nuts'], $data['allergens']);
        self::assertSame(['E322'], $data['additives']);
        self::assertSame(400.0, $data['quantityGrams']);
        self::assertSame(539.0, $data['nutriments']['kcal']);
        self::assertSame(6.3, $data['nutriments']['protein']);
        self::assertNull($data['nutriments']['salt']);
    }

    public function testCiqualNumberParsing(): void
    {
        self::assertSame(12.5, ImportCiqualCommand::number('12,5'));
        self::assertSame(0.5, ImportCiqualCommand::number('< 0,5'));
        self::assertSame(0.0, ImportCiqualCommand::number('traces'));
        self::assertSame(0.0, ImportCiqualCommand::number('-'));
    }

    private function ingredient(string $name, float $kcal, float $protein, float $carbs, float $fat): Ingredient
    {
        $ingredient = new Ingredient();
        $ingredient->name = $name;
        $ingredient->kcalPer100g = $kcal;
        $ingredient->proteinPer100g = $protein;
        $ingredient->carbsPer100g = $carbs;
        $ingredient->fatPer100g = $fat;

        return $ingredient;
    }

    /** @param list<array{0: Ingredient, 1: float|int}> $lines */
    private function recipe(int $servings, array $lines): Recipe
    {
        $recipe = new Recipe();
        $recipe->servings = $servings;
        foreach ($lines as [$ingredient, $grams]) {
            $line = new RecipeIngredient();
            $line->ingredient = $ingredient;
            $line->grams = (float) $grams;
            $recipe->addIngredient($line);
        }

        return $recipe;
    }

    private function fridgeItem(Ingredient $ingredient, ?float $grams): FridgeItem
    {
        $item = new FridgeItem();
        $item->ingredient = $ingredient;
        $item->quantityGrams = $grams;

        return $item;
    }
}
