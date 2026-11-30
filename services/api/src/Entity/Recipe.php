<?php

declare(strict_types=1);

namespace App\Entity;

use ApiPlatform\Doctrine\Orm\Filter\BooleanFilter;
use ApiPlatform\Doctrine\Orm\Filter\OrderFilter;
use ApiPlatform\Doctrine\Orm\Filter\RangeFilter;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Post;
use App\Enum\MealType;
use App\State\RecipeProcessor;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Attribute\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity]
#[ApiResource(
    operations: [
        new GetCollection(),
        new Get(),
        new Post(processor: RecipeProcessor::class),
        new Patch(
            security: "is_granted('ROLE_ADMIN') or object.author == user",
            processor: RecipeProcessor::class,
        ),
        new Delete(security: "is_granted('ROLE_ADMIN') or object.author == user"),
    ],
    normalizationContext: ['groups' => ['recipe:read', 'recipe:summary', 'ingredient:read']],
    denormalizationContext: ['groups' => ['recipe:write']],
    order: ['id' => 'DESC'],
)]
#[ApiFilter(SearchFilter::class, properties: ['title' => 'ipartial', 'mealType' => 'exact'])]
#[ApiFilter(RangeFilter::class, properties: ['prepMinutes', 'kcalPerServing', 'proteinPerServing'])]
#[ApiFilter(BooleanFilter::class, properties: ['vegetarian', 'vegan', 'glutenFree', 'lactoseFree'])]
#[ApiFilter(OrderFilter::class, properties: ['prepMinutes', 'kcalPerServing', 'proteinPerServing', 'ratingAverage'])]
class Recipe
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 160)]
    #[Assert\NotBlank]
    #[Assert\Length(max: 160)]
    #[Groups(['recipe:summary', 'recipe:write'])]
    public string $title = '';

    #[ORM\Column(type: Types::TEXT)]
    #[Groups(['recipe:read', 'recipe:write'])]
    public string $description = '';

    /** @var list<string> */
    #[ORM\Column]
    #[Assert\All([new Assert\Type('string'), new Assert\NotBlank()])]
    #[Groups(['recipe:read', 'recipe:write'])]
    public array $steps = [];

    #[ORM\Column]
    #[Assert\Range(min: 0, max: 1440)]
    #[Groups(['recipe:summary', 'recipe:write'])]
    public int $prepMinutes = 15;

    #[ORM\Column]
    #[Assert\Range(min: 1, max: 50)]
    #[Groups(['recipe:summary', 'recipe:write'])]
    public int $servings = 1;

    #[ORM\Column(enumType: MealType::class)]
    #[Groups(['recipe:summary', 'recipe:write'])]
    public MealType $mealType = MealType::Lunch;

    #[ORM\Column]
    #[Groups(['recipe:summary', 'recipe:write'])]
    public bool $vegetarian = false;

    #[ORM\Column]
    #[Groups(['recipe:summary', 'recipe:write'])]
    public bool $vegan = false;

    #[ORM\Column]
    #[Groups(['recipe:summary', 'recipe:write'])]
    public bool $glutenFree = false;

    #[ORM\Column]
    #[Groups(['recipe:summary', 'recipe:write'])]
    public bool $lactoseFree = false;

    #[ORM\Column]
    #[Groups(['recipe:read', 'recipe:write'])]
    public bool $isPublic = true;

    #[ORM\Column(length: 500, nullable: true)]
    #[Assert\Url(requireTld: true)]
    #[Groups(['recipe:summary', 'recipe:write'])]
    public ?string $imageUrl = null;

    // Valeurs par portion, recalculées à chaque enregistrement.
    #[ORM\Column]
    #[Groups(['recipe:summary'])]
    public float $kcalPerServing = 0;

    #[ORM\Column]
    #[Groups(['recipe:summary'])]
    public float $proteinPerServing = 0;

    #[ORM\Column]
    #[Groups(['recipe:summary'])]
    public float $carbsPerServing = 0;

    #[ORM\Column]
    #[Groups(['recipe:summary'])]
    public float $fatPerServing = 0;

    #[ORM\Column]
    #[Groups(['recipe:summary'])]
    public float $ratingAverage = 0;

    #[ORM\Column]
    #[Groups(['recipe:summary'])]
    public int $ratingCount = 0;

    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(nullable: true, onDelete: 'SET NULL')]
    public ?User $author = null;

    /** @var Collection<int, RecipeIngredient> */
    #[ORM\OneToMany(mappedBy: 'recipe', targetEntity: RecipeIngredient::class, cascade: ['persist', 'remove'], orphanRemoval: true)]
    #[Assert\Valid]
    #[Assert\Count(min: 1, minMessage: 'Une recette contient au moins un ingrédient.')]
    #[Groups(['recipe:read', 'recipe:write'])]
    private Collection $ingredients;

    public function __construct()
    {
        $this->ingredients = new ArrayCollection();
    }

    #[Groups(['recipe:summary'])]
    public function getId(): ?int
    {
        return $this->id;
    }

    #[Groups(['recipe:read'])]
    public function getAuthorId(): ?int
    {
        return $this->author?->getId();
    }

    /** @return Collection<int, RecipeIngredient> */
    public function getIngredients(): Collection
    {
        return $this->ingredients;
    }

    public function addIngredient(RecipeIngredient $ingredient): void
    {
        if (!$this->ingredients->contains($ingredient)) {
            $this->ingredients->add($ingredient);
            $ingredient->recipe = $this;
        }
    }

    public function removeIngredient(RecipeIngredient $ingredient): void
    {
        $this->ingredients->removeElement($ingredient);
    }
}
