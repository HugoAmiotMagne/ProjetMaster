<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\FridgeItem;
use App\Entity\MealLog;
use App\Entity\SportProfile;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;

/** Tableau de bord : apports du jour et de la semaine comparés à l'objectif. */
class DashboardService
{
    private const EXPIRY_ALERT_DAYS = 3;

    public function __construct(private readonly EntityManagerInterface $em)
    {
    }

    /** @return array<string, mixed> */
    public function summary(User $user, \DateTimeImmutable $day): array
    {
        $timezone = $day->getTimezone();
        $day = $day->setTime(0, 0);
        $monday = $day->modify('monday this week');
        $nextMonday = $monday->modify('+7 days');

        /** @var list<MealLog> $logs */
        $logs = $this->em->createQuery(
            'SELECT l FROM '.MealLog::class.' l WHERE l.user = :user AND l.eatenAt >= :from AND l.eatenAt < :to'
        )->setParameters(['user' => $user, 'from' => $monday, 'to' => $nextMonday])->getResult();

        $week = [];
        for ($i = 0; $i < 7; ++$i) {
            $week[$monday->modify("+$i days")->format('Y-m-d')] = self::emptyTotals();
        }
        foreach ($logs as $log) {
            $key = $log->eatenAt->setTimezone($timezone)->format('Y-m-d');
            if (!isset($week[$key])) {
                continue;
            }
            $week[$key]['kcal'] += $log->kcal;
            $week[$key]['proteinG'] += $log->proteinG;
            $week[$key]['carbsG'] += $log->carbsG;
            $week[$key]['fatG'] += $log->fatG;
        }

        $profile = $this->em->getRepository(SportProfile::class)->findOneBy(['user' => $user]);

        /** @var list<FridgeItem> $expiring */
        $expiring = $this->em->createQuery(
            'SELECT f FROM '.FridgeItem::class.' f WHERE f.user = :user AND f.expiresAt IS NOT NULL AND f.expiresAt <= :limit ORDER BY f.expiresAt ASC'
        )->setParameters([
            'user' => $user,
            'limit' => (new \DateTimeImmutable('today', $timezone))->modify('+'.self::EXPIRY_ALERT_DAYS.' days'),
        ])->getResult();

        return [
            'date' => $day->format('Y-m-d'),
            'target' => null === $profile ? null : [
                'kcal' => $profile->targetCalories,
                'proteinG' => $profile->targetProteinG,
                'carbsG' => $profile->targetCarbsG,
                'fatG' => $profile->targetFatG,
            ],
            'day' => self::rounded($week[$day->format('Y-m-d')]),
            'week' => array_map(
                static fn (string $date, array $totals): array => ['date' => $date] + self::rounded($totals),
                array_keys($week),
                $week,
            ),
            'expiringSoon' => array_map(
                static fn (FridgeItem $item): array => [
                    'id' => $item->getId(),
                    'label' => $item->label,
                    'expiresAt' => $item->expiresAt?->format('Y-m-d'),
                ],
                $expiring,
            ),
        ];
    }

    /** @return array{kcal: float, proteinG: float, carbsG: float, fatG: float} */
    private static function emptyTotals(): array
    {
        return ['kcal' => 0.0, 'proteinG' => 0.0, 'carbsG' => 0.0, 'fatG' => 0.0];
    }

    /**
     * @param array<string, float> $totals
     *
     * @return array<string, float>
     */
    private static function rounded(array $totals): array
    {
        return array_map(static fn (float $value): float => round($value, 1), $totals);
    }
}
