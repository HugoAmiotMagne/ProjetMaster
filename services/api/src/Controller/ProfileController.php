<?php

declare(strict_types=1);

namespace App\Controller;

use App\Dto\ProfileInput;
use App\Entity\SportProfile;
use App\Service\NutritionCalculator;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

final class ProfileController extends ApiController
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly NutritionCalculator $calculator,
    ) {
    }

    #[Route('/api/me/profile', methods: ['GET'])]
    public function show(): JsonResponse
    {
        $profile = $this->em->getRepository(SportProfile::class)->findOneBy(['user' => $this->currentUser()]);
        if (null === $profile) {
            throw $this->createNotFoundException('Profil sportif non renseigné.');
        }

        return $this->json($profile, context: ['groups' => ['profile:read']]);
    }

    #[Route('/api/me/profile', methods: ['PUT'])]
    public function save(#[MapRequestPayload] ProfileInput $input): JsonResponse
    {
        $user = $this->currentUser();
        $profile = $this->em->getRepository(SportProfile::class)->findOneBy(['user' => $user]);
        if (null === $profile) {
            $profile = new SportProfile();
            $profile->user = $user;
            $this->em->persist($profile);
        }

        \assert(null !== $input->birthDate && null !== $input->sex && null !== $input->activityLevel && null !== $input->goal);
        $profile->birthDate = $input->birthDate;
        $profile->sex = $input->sex;
        $profile->heightCm = $input->heightCm;
        $profile->weightKg = $input->weightKg;
        $profile->activityLevel = $input->activityLevel;
        $profile->goal = $input->goal;
        $profile->vegetarian = $input->vegetarian || $input->vegan;
        $profile->vegan = $input->vegan;
        $profile->glutenFree = $input->glutenFree;
        $profile->lactoseFree = $input->lactoseFree;
        $profile->allergies = array_values(array_unique(array_map('trim', $input->allergies)));
        $this->calculator->apply($profile);

        $user->healthConsentAt ??= new \DateTimeImmutable();
        $this->em->flush();

        return $this->json($profile, context: ['groups' => ['profile:read']]);
    }
}
