<?php

declare(strict_types=1);

namespace App\Command;

use App\Entity\Ingredient;
use App\Entity\Recipe;
use App\Entity\RecipeIngredient;
use App\Enum\Aisle;
use App\Enum\MealType;
use App\Service\RecipeNutritionCalculator;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

#[AsCommand(name: 'app:seed', description: 'Charge les ingrédients et recettes de démonstration (sans doublons).')]
final class SeedCommand extends Command
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly RecipeNutritionCalculator $calculator,
        #[Autowire('%kernel.project_dir%/data/seed.json')]
        private readonly string $seedFile,
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        /** @var array{ingredients: list<array<string, mixed>>, recipes: list<array<string, mixed>>} $seed */
        $seed = json_decode((string) file_get_contents($this->seedFile), true, flags: \JSON_THROW_ON_ERROR);

        $ingredients = [];
        foreach ($this->em->getRepository(Ingredient::class)->findAll() as $existing) {
            $ingredients[$existing->name] = $existing;
        }
        $createdIngredients = 0;
        foreach ($seed['ingredients'] as $row) {
            if (isset($ingredients[$row['name']])) {
                continue;
            }
            $ingredient = new Ingredient();
            $ingredient->name = $row['name'];
            $ingredient->aisle = Aisle::from($row['aisle']);
            $ingredient->kcalPer100g = (float) $row['kcal'];
            $ingredient->proteinPer100g = (float) $row['protein'];
            $ingredient->carbsPer100g = (float) $row['carbs'];
            $ingredient->fatPer100g = (float) $row['fat'];
            $ingredient->aliases = $row['aliases'];
            $this->em->persist($ingredient);
            $ingredients[$ingredient->name] = $ingredient;
            ++$createdIngredients;
        }

        $createdRecipes = 0;
        foreach ($seed['recipes'] as $row) {
            if (null !== $this->em->getRepository(Recipe::class)->findOneBy(['title' => $row['title']])) {
                continue;
            }
            $recipe = new Recipe();
            $recipe->title = $row['title'];
            $recipe->description = $row['description'];
            $recipe->mealType = MealType::from($row['mealType']);
            $recipe->prepMinutes = (int) $row['prepMinutes'];
            $recipe->servings = (int) $row['servings'];
            $recipe->steps = $row['steps'];
            $recipe->vegan = (bool) ($row['vegan'] ?? false);
            $recipe->vegetarian = (bool) ($row['vegetarian'] ?? false) || $recipe->vegan;
            $recipe->glutenFree = (bool) ($row['glutenFree'] ?? false);
            $recipe->lactoseFree = (bool) ($row['lactoseFree'] ?? false);
            foreach ($row['ingredients'] as $name => $grams) {
                if (!isset($ingredients[$name])) {
                    $io->warning(\sprintf('Ingrédient inconnu « %s » dans « %s ».', $name, $recipe->title));
                    continue;
                }
                $line = new RecipeIngredient();
                $line->ingredient = $ingredients[$name];
                $line->grams = (float) $grams;
                $recipe->addIngredient($line);
            }
            $this->calculator->apply($recipe);
            $this->em->persist($recipe);
            ++$createdRecipes;
        }

        $this->em->flush();
        $io->success(\sprintf('%d ingrédients et %d recettes ajoutés.', $createdIngredients, $createdRecipes));

        return Command::SUCCESS;
    }
}
