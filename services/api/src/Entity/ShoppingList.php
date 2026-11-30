<?php

declare(strict_types=1);

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Attribute\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity]
#[ApiResource(
    operations: [new GetCollection(), new Get(), new Post(), new Delete()],
    normalizationContext: ['groups' => ['shopping:read', 'ingredient:read']],
    denormalizationContext: ['groups' => ['shopping:write']],
    order: ['id' => 'DESC'],
)]
class ShoppingList implements OwnedInterface
{
    use OwnedTrait;

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 120)]
    #[Assert\NotBlank]
    #[Groups(['shopping:read', 'shopping:write'])]
    public string $name = '';

    #[ORM\Column]
    #[Groups(['shopping:read'])]
    public \DateTimeImmutable $createdAt;

    /** @var Collection<int, ShoppingListItem> */
    #[ORM\OneToMany(mappedBy: 'list', targetEntity: ShoppingListItem::class, cascade: ['persist', 'remove'], orphanRemoval: true)]
    #[ORM\OrderBy(['aisle' => 'ASC', 'label' => 'ASC'])]
    #[Groups(['shopping:read'])]
    private Collection $items;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
        $this->items = new ArrayCollection();
    }

    #[Groups(['shopping:read'])]
    public function getId(): ?int
    {
        return $this->id;
    }

    /** @return Collection<int, ShoppingListItem> */
    public function getItems(): Collection
    {
        return $this->items;
    }

    public function addItem(ShoppingListItem $item): void
    {
        if (!$this->items->contains($item)) {
            $this->items->add($item);
            $item->list = $this;
        }
    }
}
