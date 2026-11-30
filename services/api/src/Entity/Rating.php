<?php

declare(strict_types=1);

namespace App\Entity;

use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use App\State\RatingProcessor;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Attribute\Groups;
use Symfony\Component\Validator\Constraints as Assert;

/** Note d'une recette. Publier une nouvelle note remplace la précédente du même utilisateur. */
#[ORM\Entity]
#[ORM\UniqueConstraint(columns: ['user_id', 'recipe_id'])]
#[ApiResource(
    operations: [
        new GetCollection(),
        new Get(),
        new Post(processor: RatingProcessor::class),
    ],
    normalizationContext: ['groups' => ['rating:read']],
    denormalizationContext: ['groups' => ['rating:write']],
    order: ['id' => 'DESC'],
)]
#[ApiFilter(SearchFilter::class, properties: ['recipe' => 'exact'])]
class Rating
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    public ?User $user = null;

    #[ORM\ManyToOne(targetEntity: Recipe::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    #[Assert\NotNull]
    #[Groups(['rating:write'])]
    public ?Recipe $recipe = null;

    #[ORM\Column(type: Types::SMALLINT)]
    #[Assert\Range(min: 1, max: 5)]
    #[Groups(['rating:read', 'rating:write'])]
    public int $score = 5;

    #[ORM\Column(length: 1000, nullable: true)]
    #[Assert\Length(max: 1000)]
    #[Groups(['rating:read', 'rating:write'])]
    public ?string $comment = null;

    #[ORM\Column]
    #[Groups(['rating:read'])]
    public \DateTimeImmutable $createdAt;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
    }

    #[Groups(['rating:read'])]
    public function getId(): ?int
    {
        return $this->id;
    }

    #[Groups(['rating:read'])]
    public function getAuthorName(): string
    {
        return $this->user?->displayName ?? '';
    }
}
