<?php

namespace App\Service;

use App\Entity\Quest;
use App\Entity\User;
use App\Repository\SeriesRepository;

final readonly class ReviewAllowance
{
    private const int PAID_REVIEWS_PER_DAY = 3;
    private const string TIMEZONE = 'Europe/Paris';

    public function __construct(private SeriesRepository $series)
    {
    }

    /**
     * Le nombre de révisions encore payées aujourd'hui dans ce lieu. Au-delà, on s'entraîne sans gagner de sous.
     */
    public function countLeft(User $user, Quest $quest): int
    {
        $midnight = new \DateTimeImmutable('today', new \DateTimeZone(self::TIMEZONE));

        return max(0, self::PAID_REVIEWS_PER_DAY - $this->series->countPaidReviewsSince($user, $quest, $midnight));
    }
}
