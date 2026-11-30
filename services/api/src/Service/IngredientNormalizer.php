<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\Ingredient;
use Doctrine\ORM\EntityManagerInterface;

/** Rattache un nom libre (photo, voix, produit) à un ingrédient de référence. */
class IngredientNormalizer
{
    /** @var array<string, Ingredient>|null */
    private ?array $index = null;

    public function __construct(private readonly EntityManagerInterface $em)
    {
    }

    public function match(string $name): ?Ingredient
    {
        $query = TextNormalizer::normalize($name);
        if ('' === $query) {
            return null;
        }
        $index = $this->index();
        if (isset($index[$query])) {
            return $index[$query];
        }

        // À défaut de correspondance exacte : le nom connu le plus long contenu dans la saisie
        // (« blanc de poulet fermier » → « blanc de poulet »).
        $best = null;
        $bestLength = 0;
        foreach ($index as $key => $ingredient) {
            $length = \strlen($key);
            if ($length > $bestLength && $length >= 4 && str_contains(' '.$query.' ', ' '.$key.' ')) {
                $best = $ingredient;
                $bestLength = $length;
            }
        }

        return $best;
    }

    /** @return array<string, Ingredient> */
    private function index(): array
    {
        if (null === $this->index) {
            $this->index = [];
            foreach ($this->em->getRepository(Ingredient::class)->findAll() as $ingredient) {
                foreach ([$ingredient->name, ...$ingredient->aliases] as $label) {
                    $key = TextNormalizer::normalize($label);
                    if ('' !== $key) {
                        $this->index[$key] ??= $ingredient;
                    }
                }
            }
        }

        return $this->index;
    }
}
