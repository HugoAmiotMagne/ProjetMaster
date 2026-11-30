<?php

declare(strict_types=1);

namespace App\Doctrine;

use App\Entity\OwnedInterface;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Attribute\AsDoctrineListener;
use Doctrine\ORM\Event\PrePersistEventArgs;
use Doctrine\ORM\Events;
use Symfony\Bundle\SecurityBundle\Security;

/** Attribue automatiquement une ressource privée à l'utilisateur connecté lors de sa création. */
#[AsDoctrineListener(event: Events::prePersist)]
final class OwnerListener
{
    public function __construct(private readonly Security $security)
    {
    }

    public function prePersist(PrePersistEventArgs $args): void
    {
        $entity = $args->getObject();
        if (!$entity instanceof OwnedInterface || null !== $entity->getUser()) {
            return;
        }
        $user = $this->security->getUser();
        if ($user instanceof User) {
            $entity->setUser($user);
        }
    }
}
