<?php

declare(strict_types=1);

namespace App\Controller;

use App\Service\DashboardService;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\Routing\Attribute\Route;

final class DashboardController extends ApiController
{
    /** Paramètres : date (AAAA-MM-JJ, défaut aujourd'hui) et tz (fuseau IANA, défaut Europe/Paris). */
    #[Route('/api/dashboard', methods: ['GET'])]
    public function __invoke(Request $request, DashboardService $dashboard): JsonResponse
    {
        try {
            $timezone = new \DateTimeZone($request->query->getString('tz', 'Europe/Paris'));
            $date = $request->query->getString('date');
            if ('' !== $date && 1 !== preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
                throw new \InvalidArgumentException('date');
            }
            $day = new \DateTimeImmutable('' === $date ? 'today' : $date, $timezone);
        } catch (\Exception) {
            throw new BadRequestHttpException('Paramètres « date » ou « tz » invalides.');
        }

        return $this->json($dashboard->summary($this->currentUser(), $day));
    }
}
