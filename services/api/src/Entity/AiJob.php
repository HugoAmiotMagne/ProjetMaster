<?php

declare(strict_types=1);

namespace App\Entity;

use App\Enum\AiJobStatus;
use App\Enum\AiJobType;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Attribute\Groups;

/** Analyse IA asynchrone (photo ou voix), traitée par un worker Messenger. */
#[ORM\Entity]
class AiJob implements OwnedInterface
{
    use OwnedTrait;

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(enumType: AiJobType::class)]
    #[Groups(['job:read'])]
    public AiJobType $type;

    #[ORM\Column(enumType: AiJobStatus::class)]
    #[Groups(['job:read'])]
    public AiJobStatus $status = AiJobStatus::Pending;

    #[ORM\Column(length: 1000, nullable: true)]
    #[Groups(['job:read'])]
    public ?string $transcript = null;

    /**
     * Aliments détectés, après normalisation vers la table Ingredient.
     *
     * @var list<array{label: string, ingredientId: int|null, ingredientName: string|null, grams: float|null, confidence: float}>
     */
    #[ORM\Column]
    #[Groups(['job:read'])]
    public array $items = [];

    #[ORM\Column(length: 255, nullable: true)]
    #[Groups(['job:read'])]
    public ?string $error = null;

    #[ORM\Column]
    #[Groups(['job:read'])]
    public \DateTimeImmutable $createdAt;

    public function __construct(AiJobType $type)
    {
        $this->type = $type;
        $this->createdAt = new \DateTimeImmutable();
    }

    #[Groups(['job:read'])]
    public function getId(): ?int
    {
        return $this->id;
    }
}
