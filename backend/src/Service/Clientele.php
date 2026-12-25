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
    private const int COINS_PER_CLIENT = 80;
    /** La toute première vient sans attendre, pour voir la nouvelle couturière. */
    private const int CURIOUS_CLIENTS = 1;

    public function __construct(
        private EnrollmentRepository $enrollments,
        private CreationRepository $creations,
        private VillageDay $day,
    ) {
    }

    /** Une cliente achète un seul vêtement : celles qui restent n'ont rien acheté. La nuit, elles dorment. */
    public function countWaitingFor(User $user): int
    {
        if ($this->day->isNightFor($user)) {
            return 0;
        }

        $attracted = self::CURIOUS_CLIENTS + intdiv($this->enrollments->sumEarnedBy($user), self::COINS_PER_CLIENT);

        return max(0, $attracted - $this->creations->countSoldBy($user));
    }

    /** Les sous à gagner en français avant la prochaine cliente. */
    public function getCoinsBeforeNextFor(User $user): int
    {
        return self::COINS_PER_CLIENT - $this->enrollments->sumEarnedBy($user) % self::COINS_PER_CLIENT;
    }
}
