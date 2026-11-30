<?php

declare(strict_types=1);

namespace App\Entity;

use ApiPlatform\Doctrine\Orm\Filter\DateFilter;
use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use App\State\MealLogProcessor;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Attribute\Groups;
use Symfony\Component\Validator\Constraints as Assert;

/** Entrée du journal alimentaire. Les macros sont figées au moment de la saisie. */
#[ORM\Entity]
#[ORM\Index(columns: ['eaten_at'])]
#[ApiResource(
    operations: [
        new GetCollection(),
        new Get(),
        new Post(processor: MealLogProcessor::class),
        new Delete(),
    ],
    normalizationContext: ['groups' => ['log:read', 'recipe:summary']],
    denormalizationContext: ['groups' => ['log:write']],
    order: ['eatenAt' => 'DESC'],
    paginationItemsPerPage: 100,
)]
#[ApiFilter(DateFilter::class, properties: ['eatenAt'])]
class MealLog implements OwnedInterface
{
    use OwnedTrait;

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column]
    #[Groups(['log:read', 'log:write'])]
    public \DateTimeImmutable $eatenAt;

    #[ORM\ManyToOne(targetEntity: Recipe::class)]
    #[ORM\JoinColumn(nullable: true, onDelete: 'SET NULL')]
    #[Groups(['log:read', 'log:write'])]
    public ?Recipe $recipe = null;

    #[ORM\Column(length: 160)]
    #[Assert\Length(max: 160)]
    #[Groups(['log:read', 'log:write'])]
    public string $label = '';

    #[ORM\Column]
    #[Assert\Range(min: 0.25, max: 20)]
    #[Groups(['log:read', 'log:write'])]
    public float $servings = 1;

    // Renseignés par le client seulement pour une saisie libre (sans recette).
    #[ORM\Column]
    #[Assert\PositiveOrZero]
    #[Groups(['log:read', 'log:write'])]
    public float $kcal = 0;

    #[ORM\Column]
    #[Assert\PositiveOrZero]
    #[Groups(['log:read', 'log:write'])]
    public float $proteinG = 0;

    #[ORM\Column]
    #[Assert\PositiveOrZero]
    #[Groups(['log:read', 'log:write'])]
    public float $carbsG = 0;

    #[ORM\Column]
    #[Assert\PositiveOrZero]
    #[Groups(['log:read', 'log:write'])]
    public float $fatG = 0;

    public function __construct()
    {
        $this->eatenAt = new \DateTimeImmutable();
    }

    #[Groups(['log:read'])]
    public function getId(): ?int
    {
        return $this->id;
    }
}
