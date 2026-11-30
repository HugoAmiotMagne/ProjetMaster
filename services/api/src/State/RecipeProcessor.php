<?php

declare(strict_types=1);

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\Recipe;
use App\Entity\User;
use App\Service\RecipeNutritionCalculator;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

/**
 * Renseigne l'auteur et recalcule les valeurs nutritionnelles avant l'enregistrement.
 *
 * @implements ProcessorInterface<Recipe, Recipe>
 */
final class RecipeProcessor implements ProcessorInterface
{
    /** @param ProcessorInterface<Recipe, Recipe> $persistProcessor */
    public function __construct(
        #[Autowire(service: 'api_platform.doctrine.orm.state.persist_processor')]
        private readonly ProcessorInterface $persistProcessor,
        private readonly RecipeNutritionCalculator $calculator,
        private readonly Security $security,
    ) {
    }

    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): Recipe
    {
        $user = $this->security->getUser();
        if (null === $data->author && $user instanceof User) {
            $data->author = $user;
        }
        $this->calculator->apply($data);

        return $this->persistProcessor->process($data, $operation, $uriVariables, $context);
    }
}
