<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\FridgeItem;
use App\Entity\Ingredient;
use App\Entity\MealPlan;
use App\Entity\ShoppingList;
use App\Entity\ShoppingListItem;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;

/** Liste de courses = ingrédients du planning des repas, moins le contenu du frigo. */
class ShoppingListGenerator
{
    public function __construct(private readonly EntityManagerInterface $em)
    {
    }

    public function generate(User $user, \DateTimeImmutable $from, \DateTimeImmutable $to): ShoppingList
    {
        /** @var list<MealPlan> $plans */
        $plans = $this->em->createQuery(
            'SELECT p, r, ri, i FROM '.MealPlan::class.' p JOIN p.recipe r JOIN r.ingredients ri JOIN ri.ingredient i
             WHERE p.user = :user AND p.date BETWEEN :from AND :to'
        )->setParameters(['user' => $user, 'from' => $from, 'to' => $to])->getResult();

        $fridge = $this->em->getRepository(FridgeItem::class)->findBy(['user' => $user]);

        $list = new ShoppingList();
        $list->setUser($user);
        $list->name = \sprintf('Courses du %s au %s', $from->format('d/m'), $to->format('d/m'));
        foreach ($this->missing($plans, $fridge) as [$ingredient, $grams]) {
            $item = new ShoppingListItem();
            $item->ingredient = $ingredient;
            $item->label = $ingredient->name;
            $item->grams = $grams;
            $item->aisle = $ingredient->aisle;
            $list->addItem($item);
        }

        $this->em->persist($list);
        $this->em->flush();

        return $list;
    }

    /**
     * Calcul pur (testable sans base de données).
     *
     * @param iterable<MealPlan>   $plans
     * @param iterable<FridgeItem> $fridge
     *
     * @return list<array{0: Ingredient, 1: float}> ingrédients à acheter et grammes manquants
     */
    public function missing(iterable $plans, iterable $fridge): array
    {
        /** @var array<int, array{0: Ingredient, 1: float}> $needs */
        $needs = [];
        foreach ($plans as $plan) {
            $recipe = $plan->recipe;
            if (null === $recipe) {
                continue;
            }
            $factor = $plan->servings / max(1, $recipe->servings);
            foreach ($recipe->getIngredients() as $line) {
                if (null === $line->ingredient) {
                    continue;
                }
                $key = spl_object_id($line->ingredient);
                $needs[$key] ??= [$line->ingredient, 0.0];
                $needs[$key][1] += $line->grams * $factor;
            }
        }

        /** @var array<int, float> $stock */
        $stock = [];
        foreach ($fridge as $item) {
            if (null === $item->ingredient) {
                continue;
            }
            $key = spl_object_id($item->ingredient);
            // Quantité inconnue : on considère que l'ingrédient est disponible en quantité suffisante.
            $stock[$key] = ($stock[$key] ?? 0.0) + ($item->quantityGrams ?? \INF);
        }

        $missing = [];
        foreach ($needs as $key => [$ingredient, $grams]) {
            $toBuy = $grams - ($stock[$key] ?? 0.0);
            if ($toBuy > 0.5) {
                $missing[] = [$ingredient, (float) ceil($toBuy)];
            }
        }

        return $missing;
    }
}
