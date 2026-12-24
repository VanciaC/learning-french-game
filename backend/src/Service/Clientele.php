<?php

namespace App\Service;

use App\Entity\User;
use App\Repository\CreationRepository;
use App\Repository\EnrollmentRepository;

/**
 * Les clientes viennent grâce au français : coudre à la chaîne ne remplace pas les révisions.
 */
final readonly class Clientele
{
    private const COINS_PER_CLIENT = 100;

    public function __construct(
        private EnrollmentRepository $enrollments,
        private CreationRepository $creations,
    ) {
    }

    /** Une cliente achète un seul vêtement : celles qui restent sont celles qui n'ont rien acheté. */
    public function countWaitingFor(User $user): int
    {
        $attracted = intdiv($this->enrollments->sumEarnedBy($user), self::COINS_PER_CLIENT);

        return max(0, $attracted - $this->creations->countSoldBy($user));
    }

    /** Les sous à gagner en français avant la prochaine cliente. */
    public function getCoinsBeforeNextFor(User $user): int
    {
        return self::COINS_PER_CLIENT - $this->enrollments->sumEarnedBy($user) % self::COINS_PER_CLIENT;
    }
}
