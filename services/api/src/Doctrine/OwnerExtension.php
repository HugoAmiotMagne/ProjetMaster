<?php

declare(strict_types=1);

namespace App\Doctrine;

use ApiPlatform\Doctrine\Orm\Extension\QueryCollectionExtensionInterface;
use ApiPlatform\Doctrine\Orm\Extension\QueryItemExtensionInterface;
use ApiPlatform\Doctrine\Orm\Util\QueryNameGeneratorInterface;
use ApiPlatform\Metadata\Operation;
use App\Entity\OwnedInterface;
use App\Entity\Recipe;
use App\Entity\ShoppingListItem;
use App\Entity\User;
use Doctrine\ORM\QueryBuilder;
use Symfony\Bundle\SecurityBundle\Security;

/**
 * Cloisonne les données : chaque requête API Platform est limitée à ce que l'utilisateur a le droit de voir.
 */
final class OwnerExtension implements QueryCollectionExtensionInterface, QueryItemExtensionInterface
{
    public function __construct(private readonly Security $security)
    {
    }

    public function applyToCollection(QueryBuilder $queryBuilder, QueryNameGeneratorInterface $queryNameGenerator, string $resourceClass, ?Operation $operation = null, array $context = []): void
    {
        $this->restrict($queryBuilder, $resourceClass);
    }

    public function applyToItem(QueryBuilder $queryBuilder, QueryNameGeneratorInterface $queryNameGenerator, string $resourceClass, array $identifiers, ?Operation $operation = null, array $context = []): void
    {
        $this->restrict($queryBuilder, $resourceClass);
    }

    private function restrict(QueryBuilder $queryBuilder, string $resourceClass): void
    {
        $user = $this->security->getUser();
        if (!$user instanceof User) {
            return;
        }
        $alias = $queryBuilder->getRootAliases()[0];

        if (is_a($resourceClass, OwnedInterface::class, true)) {
            $queryBuilder->andWhere(\sprintf('%s.user = :owner', $alias))->setParameter('owner', $user);
        } elseif (ShoppingListItem::class === $resourceClass) {
            $queryBuilder
                ->join(\sprintf('%s.list', $alias), 'owner_list')
                ->andWhere('owner_list.user = :owner')
                ->setParameter('owner', $user);
        } elseif (Recipe::class === $resourceClass && !$this->security->isGranted('ROLE_ADMIN')) {
            $queryBuilder
                ->andWhere(\sprintf('%s.isPublic = true OR %s.author = :owner', $alias, $alias))
                ->setParameter('owner', $user);
        }
    }
}
