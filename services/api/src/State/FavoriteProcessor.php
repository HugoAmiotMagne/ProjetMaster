<?php

declare(strict_types=1);

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\Favorite;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\SecurityBundle\Security;

/**
 * Ajout idempotent : remettre une recette en favori renvoie le favori existant.
 *
 * @implements ProcessorInterface<Favorite, Favorite>
 */
final class FavoriteProcessor implements ProcessorInterface
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly Security $security,
    ) {
    }

    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): Favorite
    {
        /** @var User $user */
        $user = $this->security->getUser();
        $existing = $this->em->getRepository(Favorite::class)->findOneBy(['user' => $user, 'recipe' => $data->recipe]);
        if (null !== $existing) {
            return $existing;
        }

        $data->setUser($user);
        $this->em->persist($data);
        $this->em->flush();

        return $data;
    }
}
