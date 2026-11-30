<?php

declare(strict_types=1);

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Post;
use App\Enum\Aisle;
use App\State\ShoppingItemProcessor;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Attribute\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity]
#[ApiResource(
    operations: [
        new Get(),
        new Post(processor: ShoppingItemProcessor::class),
        new Patch(processor: ShoppingItemProcessor::class),
        new Delete(),
    ],
    normalizationContext: ['groups' => ['shopping:read', 'ingredient:read']],
    denormalizationContext: ['groups' => ['shopping:item:write']],
)]
class ShoppingListItem
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: ShoppingList::class, inversedBy: 'items')]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    #[Assert\NotNull]
    #[Groups(['shopping:item:write'])]
    public ?ShoppingList $list = null;

    #[ORM\ManyToOne(targetEntity: Ingredient::class)]
    #[ORM\JoinColumn(nullable: true, onDelete: 'SET NULL')]
    #[Groups(['shopping:read', 'shopping:item:write'])]
    public ?Ingredient $ingredient = null;

    #[ORM\Column(length: 160)]
    #[Assert\Length(max: 160)]
    #[Groups(['shopping:read', 'shopping:item:write'])]
    public string $label = '';

    #[ORM\Column(nullable: true)]
    #[Assert\PositiveOrZero]
    #[Groups(['shopping:read', 'shopping:item:write'])]
    public ?float $grams = null;

    #[ORM\Column(enumType: Aisle::class)]
    #[Groups(['shopping:read', 'shopping:item:write'])]
    public Aisle $aisle = Aisle::Other;

    #[ORM\Column]
    #[Groups(['shopping:read', 'shopping:item:write'])]
    public bool $checked = false;

    #[Groups(['shopping:read'])]
    public function getId(): ?int
    {
        return $this->id;
    }
}
