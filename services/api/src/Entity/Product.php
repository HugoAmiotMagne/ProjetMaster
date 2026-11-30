<?php

declare(strict_types=1);

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use App\State\ProductProvider;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Attribute\Groups;

/** Produit du commerce, mis en cache depuis Open Food Facts. */
#[ORM\Entity]
#[ApiResource(
    operations: [
        new Get(
            uriTemplate: '/products/{barcode}',
            requirements: ['barcode' => '\d{8,14}'],
            provider: ProductProvider::class,
        ),
    ],
    normalizationContext: ['groups' => ['product:read', 'ingredient:read']],
)]
class Product
{
    #[ORM\Id]
    #[ORM\Column(length: 14)]
    #[Groups(['product:read'])]
    public string $barcode = '';

    #[ORM\Column(length: 255)]
    #[Groups(['product:read'])]
    public string $name = '';

    #[ORM\Column(length: 255, nullable: true)]
    #[Groups(['product:read'])]
    public ?string $brand = null;

    #[ORM\Column(length: 500, nullable: true)]
    #[Groups(['product:read'])]
    public ?string $imageUrl = null;

    /** Nutri-Score : a à e. */
    #[ORM\Column(length: 1, nullable: true)]
    #[Groups(['product:read'])]
    public ?string $nutriScore = null;

    /** Groupe NOVA : 1 à 4. */
    #[ORM\Column(nullable: true)]
    #[Groups(['product:read'])]
    public ?int $novaGroup = null;

    /** Score environnemental : a à e. */
    #[ORM\Column(length: 1, nullable: true)]
    #[Groups(['product:read'])]
    public ?string $ecoScore = null;

    /** @var list<string> */
    #[ORM\Column]
    #[Groups(['product:read'])]
    public array $allergens = [];

    /** @var list<string> */
    #[ORM\Column]
    #[Groups(['product:read'])]
    public array $additives = [];

    /**
     * Valeurs nutritionnelles pour 100 g (kcal, protein, carbs, sugars, fat, saturatedFat, fiber, salt).
     *
     * @var array<string, float|null>
     */
    #[ORM\Column]
    #[Groups(['product:read'])]
    public array $nutriments = [];

    /** Poids net du produit en grammes, s'il est connu. */
    #[ORM\Column(nullable: true)]
    #[Groups(['product:read'])]
    public ?float $quantityGrams = null;

    /** Ingrédient de référence correspondant, s'il a pu être déterminé. */
    #[ORM\ManyToOne(targetEntity: Ingredient::class)]
    #[ORM\JoinColumn(nullable: true, onDelete: 'SET NULL')]
    #[Groups(['product:read'])]
    public ?Ingredient $ingredient = null;

    #[ORM\Column]
    public \DateTimeImmutable $fetchedAt;

    public function __construct()
    {
        $this->fetchedAt = new \DateTimeImmutable();
    }
}
