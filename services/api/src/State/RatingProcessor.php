<?php

declare(strict_types=1);

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\Rating;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\SecurityBundle\Security;

/**
 * Une note par utilisateur et par recette ; met à jour la moyenne de la recette.
 *
 * @implements ProcessorInterface<Rating, Rating>
 */
final class RatingProcessor implements ProcessorInterface
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly Security $security,
    ) {
    }

    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): Rating
    {
        /** @var User $user */
        $user = $this->security->getUser();
        $recipe = $data->recipe;

        $rating = $this->em->getRepository(Rating::class)->findOneBy(['user' => $user, 'recipe' => $recipe]);
        if (null === $rating) {
            $rating = $data;
            $rating->user = $user;
            $this->em->persist($rating);
        } else {
            $rating->score = $data->score;
            $rating->comment = $data->comment;
        }
        $this->em->flush();

        $stats = $this->em->createQuery(
            'SELECT AVG(r.score) AS average, COUNT(r.id) AS total FROM '.Rating::class.' r WHERE r.recipe = :recipe'
        )->setParameter('recipe', $recipe)->getSingleResult();

        if (null !== $recipe) {
            $recipe->ratingAverage = round((float) $stats['average'], 2);
            $recipe->ratingCount = (int) $stats['total'];
            $this->em->flush();
        }

        return $rating;
    }
}
