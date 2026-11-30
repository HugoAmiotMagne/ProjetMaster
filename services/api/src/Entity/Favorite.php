<?php

declare(strict_types=1);

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use App\State\FavoriteProcessor;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Attribute\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity]
#[ORM\UniqueConstraint(columns: ['user_id', 'recipe_id'])]
#[ApiResource(
    operations: [new GetCollection(), new Get(), new Post(processor: FavoriteProcessor::class), new Delete()],
    normalizationContext: ['groups' => ['favorite:read', 'recipe:summary']],
    denormalizationContext: ['groups' => ['favorite:write']],
    paginationItemsPerPage: 100,
)]
class Favorite implements OwnedInterface
{
    use OwnedTrait;

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: Recipe::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    #[Assert\NotNull]
    #[Groups(['favorite:read', 'favorite:write'])]
    public ?Recipe $recipe = null;

    #[Groups(['favorite:read'])]
    public function getId(): ?int
    {
        return $this->id;
    }
}
