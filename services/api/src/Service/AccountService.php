<?php

declare(strict_types=1);

namespace App\Service;

use App\Dto\RegisterInput;
use App\Entity\Favorite;
use App\Entity\FridgeItem;
use App\Entity\MealLog;
use App\Entity\MealPlan;
use App\Entity\Rating;
use App\Entity\Recipe;
use App\Entity\RefreshToken;
use App\Entity\ShoppingList;
use App\Entity\SportProfile;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Serializer\Normalizer\NormalizerInterface;

/** Comptes utilisateur et droits RGPD (export et suppression des données). */
class AccountService
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly UserPasswordHasherInterface $hasher,
        private readonly NormalizerInterface $normalizer,
    ) {
    }

    public function emailExists(string $email): bool
    {
        return null !== $this->em->getRepository(User::class)->findOneBy(['email' => mb_strtolower($email)]);
    }

    public function register(RegisterInput $input): User
    {
        $user = new User();
        $user->email = mb_strtolower($input->email);
        $user->displayName = $input->displayName;
        $user->setPassword($this->hasher->hashPassword($user, $input->password));
        $this->em->persist($user);
        $this->em->flush();

        return $user;
    }

    /**
     * Droit à la portabilité : toutes les données personnelles de l'utilisateur.
     *
     * @return array<string, mixed>
     */
    public function export(User $user): array
    {
        $owned = fn (string $class): array => $this->em->getRepository($class)->findBy(['user' => $user]);
        $normalize = fn (mixed $data, array $groups): mixed => $this->normalizer->normalize($data, 'json', ['groups' => $groups]);

        return [
            'exportedAt' => (new \DateTimeImmutable())->format(\DATE_ATOM),
            'user' => $normalize($user, ['user:read']),
            'profile' => $normalize($this->em->getRepository(SportProfile::class)->findOneBy(['user' => $user]), ['profile:read']),
            'fridge' => $normalize($owned(FridgeItem::class), ['fridge:read', 'ingredient:read', 'product:read']),
            'shoppingLists' => $normalize($owned(ShoppingList::class), ['shopping:read', 'ingredient:read']),
            'mealPlans' => $normalize($owned(MealPlan::class), ['plan:read', 'recipe:summary']),
            'mealLogs' => $normalize($owned(MealLog::class), ['log:read', 'recipe:summary']),
            'favorites' => $normalize($owned(Favorite::class), ['favorite:read', 'recipe:summary']),
            'ratings' => $normalize($owned(Rating::class), ['rating:read']),
            'recipes' => $normalize(
                $this->em->getRepository(Recipe::class)->findBy(['author' => $user]),
                ['recipe:read', 'recipe:summary', 'ingredient:read'],
            ),
        ];
    }

    /** Droit à l'effacement : supprime le compte et toutes les données associées. */
    public function delete(User $user): void
    {
        // Les recettes privées disparaissent ; les recettes publiques sont conservées sans auteur.
        foreach ($this->em->getRepository(Recipe::class)->findBy(['author' => $user, 'isPublic' => false]) as $recipe) {
            $this->em->remove($recipe);
        }
        $this->em->createQuery('DELETE FROM '.RefreshToken::class.' t WHERE t.username = :email')
            ->setParameter('email', $user->email)
            ->execute();
        // Les autres tables sont purgées par les clés étrangères (ON DELETE CASCADE).
        $this->em->remove($user);
        $this->em->flush();
    }
}
