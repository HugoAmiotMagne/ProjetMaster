<?php

declare(strict_types=1);

namespace App\Entity;

use ApiPlatform\Doctrine\Orm\Filter\DateFilter;
use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Post;
use App\Enum\AddedVia;
use App\State\FridgeItemProcessor;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Attribute\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity]
#[ApiResource(
    operations: [
        new GetCollection(),
        new Get(),
        new Post(processor: FridgeItemProcessor::class),
        new Patch(processor: FridgeItemProcessor::class),
        new Delete(),
    ],
    normalizationContext: ['groups' => ['fridge:read', 'ingredient:read', 'product:read']],
    denormalizationContext: ['groups' => ['fridge:write']],
    order: ['expiresAt' => 'ASC', 'id' => 'DESC'],
    paginationItemsPerPage: 100,
)]
#[ApiFilter(DateFilter::class, properties: ['expiresAt'])]
class FridgeItem implements OwnedInterface
{
    use OwnedTrait;

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    /** Libellé affiché ; déduit du produit ou de l'ingrédient s'il est vide. */
    #[ORM\Column(length: 160)]
    #[Assert\Length(max: 160)]
    #[Groups(['fridge:read', 'fridge:write'])]
    public string $label = '';

    #[ORM\ManyToOne(targetEntity: Ingredient::class)]
    #[ORM\JoinColumn(nullable: true, onDelete: 'SET NULL')]
    #[Groups(['fridge:read', 'fridge:write'])]
    public ?Ingredient $ingredient = null;

    #[ORM\ManyToOne(targetEntity: Product::class)]
    #[ORM\JoinColumn(referencedColumnName: 'barcode', nullable: true, onDelete: 'SET NULL')]
    #[Groups(['fridge:read', 'fridge:write'])]
    public ?Product $product = null;

    /** Null = quantité inconnue. */
    #[ORM\Column(nullable: true)]
    #[Assert\PositiveOrZero]
    #[Groups(['fridge:read', 'fridge:write'])]
    public ?float $quantityGrams = null;

    #[ORM\Column(type: Types::DATE_IMMUTABLE, nullable: true)]
    #[Groups(['fridge:read', 'fridge:write'])]
    public ?\DateTimeImmutable $expiresAt = null;

    #[ORM\Column(enumType: AddedVia::class)]
    #[Groups(['fridge:read', 'fridge:write'])]
    public AddedVia $addedVia = AddedVia::Manual;

    #[ORM\Column]
    #[Groups(['fridge:read'])]
    public \DateTimeImmutable $createdAt;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
    }

    #[Groups(['fridge:read'])]
    public function getId(): ?int
    {
        return $this->id;
    }
}
