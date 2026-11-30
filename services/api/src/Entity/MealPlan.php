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
use App\Enum\MealType;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Attribute\Groups;
use Symfony\Component\Validator\Constraints as Assert;

/** Repas planifié dans la semaine. */
#[ORM\Entity]
#[ApiResource(
    operations: [new GetCollection(), new Get(), new Post(), new Patch(), new Delete()],
    normalizationContext: ['groups' => ['plan:read', 'recipe:summary']],
    denormalizationContext: ['groups' => ['plan:write']],
    order: ['date' => 'ASC'],
    paginationItemsPerPage: 100,
)]
#[ApiFilter(DateFilter::class, properties: ['date'])]
class MealPlan implements OwnedInterface
{
    use OwnedTrait;

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(type: Types::DATE_IMMUTABLE)]
    #[Assert\NotNull]
    #[Groups(['plan:read', 'plan:write'])]
    public ?\DateTimeImmutable $date = null;

    #[ORM\Column(enumType: MealType::class)]
    #[Groups(['plan:read', 'plan:write'])]
    public MealType $mealType = MealType::Lunch;

    #[ORM\ManyToOne(targetEntity: Recipe::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    #[Assert\NotNull]
    #[Groups(['plan:read', 'plan:write'])]
    public ?Recipe $recipe = null;

    #[ORM\Column]
    #[Assert\Range(min: 0.25, max: 20)]
    #[Groups(['plan:read', 'plan:write'])]
    public float $servings = 1;

    #[Groups(['plan:read'])]
    public function getId(): ?int
    {
        return $this->id;
    }
}
