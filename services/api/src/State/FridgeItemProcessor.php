<?php

declare(strict_types=1);

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\FridgeItem;
use App\Service\IngredientNormalizer;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException;

/**
 * Complète un aliment du frigo : ingrédient de référence et libellé.
 *
 * @implements ProcessorInterface<FridgeItem, FridgeItem>
 */
final class FridgeItemProcessor implements ProcessorInterface
{
    /** @param ProcessorInterface<FridgeItem, FridgeItem> $persistProcessor */
    public function __construct(
        #[Autowire(service: 'api_platform.doctrine.orm.state.persist_processor')]
        private readonly ProcessorInterface $persistProcessor,
        private readonly IngredientNormalizer $normalizer,
    ) {
    }

    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): FridgeItem
    {
        $data->label = trim($data->label);
        if (null === $data->ingredient) {
            $data->ingredient = $data->product?->ingredient
                ?? ('' !== $data->label ? $this->normalizer->match($data->label) : null);
        }
        if ('' === $data->label) {
            $data->label = $data->product?->name ?? $data->ingredient?->name ?? '';
        }
        if ('' === $data->label) {
            throw new UnprocessableEntityHttpException('Un libellé, un ingrédient ou un produit est requis.');
        }

        return $this->persistProcessor->process($data, $operation, $uriVariables, $context);
    }
}
