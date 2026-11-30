<?php

declare(strict_types=1);

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\ShoppingListItem;
use App\Enum\AddedVia;
use App\Enum\Aisle;
use App\Service\FridgeStocker;
use App\Service\IngredientNormalizer;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException;

/**
 * Complète un article de la liste et, lorsqu'il vient d'être coché, l'ajoute au frigo.
 *
 * @implements ProcessorInterface<ShoppingListItem, ShoppingListItem>
 */
final class ShoppingItemProcessor implements ProcessorInterface
{
    /** @param ProcessorInterface<ShoppingListItem, ShoppingListItem> $persistProcessor */
    public function __construct(
        #[Autowire(service: 'api_platform.doctrine.orm.state.persist_processor')]
        private readonly ProcessorInterface $persistProcessor,
        private readonly IngredientNormalizer $normalizer,
        private readonly FridgeStocker $stocker,
    ) {
    }

    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): ShoppingListItem
    {
        $data->label = trim($data->label);
        if (null === $data->ingredient && '' !== $data->label) {
            $data->ingredient = $this->normalizer->match($data->label);
        }
        if (null !== $data->ingredient) {
            if ('' === $data->label) {
                $data->label = $data->ingredient->name;
            }
            if (Aisle::Other === $data->aisle) {
                $data->aisle = $data->ingredient->aisle;
            }
        }
        if ('' === $data->label) {
            throw new UnprocessableEntityHttpException('Un libellé ou un ingrédient est requis.');
        }

        $previous = $context['previous_data'] ?? null;
        $wasChecked = $previous instanceof ShoppingListItem && $previous->checked;
        $owner = $data->list?->getUser();
        if ($data->checked && !$wasChecked && null !== $owner) {
            $this->stocker->add($owner, $data->label, $data->ingredient, null, $data->grams, AddedVia::Shopping);
        }

        return $this->persistProcessor->process($data, $operation, $uriVariables, $context);
    }
}
