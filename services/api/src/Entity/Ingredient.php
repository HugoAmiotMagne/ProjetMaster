<?php

declare(strict_types=1);

namespace App\Entity;

use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Post;
use App\Enum\Aisle;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Attribute\Groups;
use Symfony\Component\Validator\Constraints as Assert;

/** Ingrédient brut de référence (valeurs pour 100 g, issues de la table Ciqual). */
#[ORM\Entity]
#[ORM\Index(columns: ['name'])]
#[ApiResource(
    operations: [
        new GetCollection(),
        new Get(),
        new Post(security: "is_granted('ROLE_ADMIN')"),
        new Patch(security: "is_granted('ROLE_ADMIN')"),
    ],
    normalizationContext: ['groups' => ['ingredient:read']],
    denormalizationContext: ['groups' => ['ingredient:write']],
    order: ['name' => 'ASC'],
)]
#[ApiFilter(SearchFilter::class, properties: ['name' => 'ipartial', 'aisle' => 'exact'])]
class Ingredient
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 160)]
    #[Assert\NotBlank]
    #[Groups(['ingredient:read', 'ingredient:write'])]
    public string $name = '';

    #[ORM\Column(length: 16, nullable: true, unique: true)]
    #[Groups(['ingredient:read', 'ingredient:write'])]
    public ?string $ciqualCode = null;

    #[ORM\Column(enumType: Aisle::class)]
    #[Groups(['ingredient:read', 'ingredient:write'])]
    public Aisle $aisle = Aisle::Other;

    #[ORM\Column]
    #[Assert\PositiveOrZero]
    #[Groups(['ingredient:read', 'ingredient:write'])]
    public float $kcalPer100g = 0;

    #[ORM\Column]
    #[Assert\PositiveOrZero]
    #[Groups(['ingredient:read', 'ingredient:write'])]
    public float $proteinPer100g = 0;

    #[ORM\Column]
    #[Assert\PositiveOrZero]
    #[Groups(['ingredient:read', 'ingredient:write'])]
    public float $carbsPer100g = 0;

    #[ORM\Column]
    #[Assert\PositiveOrZero]
    #[Groups(['ingredient:read', 'ingredient:write'])]
    public float $fatPer100g = 0;

    /**
     * Autres noms reconnus par la normalisation (photo, voix).
     *
     * @var list<string>
     */
    #[ORM\Column]
    #[Groups(['ingredient:write'])]
    public array $aliases = [];

    #[Groups(['ingredient:read'])]
    public function getId(): ?int
    {
        return $this->id;
    }
}
