<?php

declare(strict_types=1);

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\MealLog;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException;

/**
 * « J'ai mangé cette recette » : fige les macros de la recette dans le journal.
 *
 * @implements ProcessorInterface<MealLog, MealLog>
 */
final class MealLogProcessor implements ProcessorInterface
{
    /** @param ProcessorInterface<MealLog, MealLog> $persistProcessor */
    public function __construct(
        #[Autowire(service: 'api_platform.doctrine.orm.state.persist_processor')]
        private readonly ProcessorInterface $persistProcessor,
    ) {
    }

    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): MealLog
    {
        $recipe = $data->recipe;
        if (null !== $recipe) {
            $data->label = $recipe->title;
            $data->kcal = round($recipe->kcalPerServing * $data->servings, 1);
            $data->proteinG = round($recipe->proteinPerServing * $data->servings, 1);
            $data->carbsG = round($recipe->carbsPerServing * $data->servings, 1);
            $data->fatG = round($recipe->fatPerServing * $data->servings, 1);
        } elseif ('' === trim($data->label)) {
            throw new UnprocessableEntityHttpException('Une recette ou un libellé est requis.');
        }

        return $this->persistProcessor->process($data, $operation, $uriVariables, $context);
    }
}
