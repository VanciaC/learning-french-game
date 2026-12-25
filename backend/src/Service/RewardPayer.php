<?php

namespace App\Service;

use App\Entity\Quest;
use App\Entity\User;
use App\Exception\NotEnrolledException;
use App\Repository\EnrollmentRepository;

/**
 * À appeler dans une transaction où la joueuse est verrouillée.
 */
final readonly class RewardPayer
{
    public function __construct(private EnrollmentRepository $enrollments)
    {
    }

    public function pay(User $user, Quest $quest, int $coins): void
    {
        $enrollment = $this->enrollments->findFor($user, $quest) ?? throw new NotEnrolledException();

        $user->earnCoins($coins);
        $enrollment->addEarnings($coins);
    }
}
