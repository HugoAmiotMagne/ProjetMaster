<?php

declare(strict_types=1);

namespace App\Entity;

/** Ressource privée : visible et modifiable uniquement par son propriétaire. */
interface OwnedInterface
{
    public function getUser(): ?User;

    public function setUser(User $user): void;
}
