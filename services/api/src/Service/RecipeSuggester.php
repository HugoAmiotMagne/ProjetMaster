<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\FridgeItem;
use App\Entity\Recipe;
use App\Entity\SportProfile;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;

/** « Que puis-je cuisiner ? » : prépare les données et délègue le score au service IA. */
class RecipeSuggester
{
    private const MAX_CANDIDATES = 300;
    private const MEALS_PER_DAY = 3;

    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly AiClient $aiClient,
    ) {
    }

    /**
     * @return list<array{recipe: Recipe, score: float, availableRatio: float, missing: list<array{name: string, grams: float}>}>
     */
    public function suggest(User $user, int $limit = 20): array
    {
        $profile = $this->em->getRepository(SportProfile::class)->findOneBy(['user' => $user]);
        $recipes = $this->candidates($user, $profile);
        if ([] === $recipes) {
            return [];
        }

        $today = new \DateTimeImmutable('today');
        $fridge = [];
        foreach ($this->em->getRepository(FridgeItem::class)->findBy(['user' => $user]) as $item) {
            if (null === $item->ingredient) {
                continue;
            }
            $fridge[] = [
                'ingredient_id' => $item->ingredient->getId(),
                'grams' => $item->quantityGrams,
                'days_to_expiry' => null === $item->expiresAt ? null : (int) $today->diff($item->expiresAt)->format('%r%a'),
            ];
        }

        $payload = [
            'fridge' => $fridge,
            'recipes' => [],
            'target_meal_calories' => null !== $profile && $profile->targetCalories > 0
                ? $profile->targetCalories / self::MEALS_PER_DAY
                : null,
            'limit' => $limit,
        ];
        $byId = [];
        foreach ($recipes as $recipe) {
            $byId[$recipe->getId()] = $recipe;
            $ingredients = [];
            foreach ($recipe->getIngredients() as $line) {
                $ingredients[] = [
                    'ingredient_id' => $line->ingredient?->getId(),
                    'name' => $line->ingredient?->name ?? '',
                    // Le score raisonne sur une portion.
                    'grams' => max(0.1, $line->grams / max(1, $recipe->servings)),
                ];
            }
            $payload['recipes'][] = [
                'id' => $recipe->getId(),
                'prep_minutes' => $recipe->prepMinutes,
                'kcal_per_serving' => $recipe->kcalPerServing,
                'ingredients' => $ingredients,
            ];
        }

        $suggestions = [];
        foreach ($this->aiClient->matchRecipes($payload) as $result) {
            $recipe = $byId[$result['recipe_id']] ?? null;
            if (null === $recipe) {
                continue;
            }
            $suggestions[] = [
                'recipe' => $recipe,
                'score' => (float) $result['score'],
                'availableRatio' => (float) $result['available_ratio'],
                'missing' => array_map(
                    static fn (array $m): array => ['name' => (string) $m['name'], 'grams' => (float) $m['grams']],
                    $result['missing'] ?? [],
                ),
            ];
        }

        return $suggestions;
    }

    /** @return list<Recipe> recettes visibles et compatibles avec le régime et les allergies */
    private function candidates(User $user, ?SportProfile $profile): array
    {
        $qb = $this->em->createQueryBuilder()
            ->select('r', 'ri', 'i')
            ->from(Recipe::class, 'r')
            ->join('r.ingredients', 'ri')
            ->join('ri.ingredient', 'i')
            ->where('r.isPublic = true OR r.author = :user')
            ->setParameter('user', $user);

        foreach (['vegetarian', 'vegan', 'glutenFree', 'lactoseFree'] as $diet) {
            if (true === $profile?->{$diet}) {
                $qb->andWhere(\sprintf('r.%s = true', $diet));
            }
        }

        /** @var list<Recipe> $recipes */
        $recipes = $qb->getQuery()->getResult();
        $allergies = array_filter(array_map(TextNormalizer::normalize(...), $profile->allergies ?? []));

        $kept = [];
        foreach ($recipes as $recipe) {
            foreach ($recipe->getIngredients() as $line) {
                $name = TextNormalizer::normalize($line->ingredient->name ?? '');
                foreach ($allergies as $allergy) {
                    if (str_contains($name, $allergy)) {
                        continue 3;
                    }
                }
            }
            $kept[] = $recipe;
            if (\count($kept) >= self::MAX_CANDIDATES) {
                break;
            }
        }

        return $kept;
    }
}
