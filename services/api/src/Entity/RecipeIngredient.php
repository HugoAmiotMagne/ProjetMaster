<?php

declare(strict_types=1);

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Attribute\Groups;
use Symfony\Component\Validator\Constraints as Assert;

// Déclarée comme ressource pour que l'IRI de l'ingrédient soit résolue à l'écriture d'une recette.
#[ORM\Entity]
#[ApiResource(
    operations: [new Get()],
    normalizationContext: ['groups' => ['recipe:read', 'ingredient:read']],
)]
class RecipeIngredient
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: Recipe::class, inversedBy: 'ingredients')]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    public ?Recipe $recipe = null;

    #[ORM\ManyToOne(targetEntity: Ingredient::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Assert\NotNull]
    #[Groups(['recipe:read', 'recipe:write'])]
    public ?Ingredient $ingredient = null;

    /** Quantité pour la recette entière, en grammes. */
    #[ORM\Column]
    #[Assert\Positive]
    #[Groups(['recipe:read', 'recipe:write'])]
    public float $grams = 0;

    #[Groups(['recipe:read'])]
    public function getId(): ?int
    {
        return $this->id;
    }
}
