<?php

namespace App\Service;

use App\Entity\User;

/**
 * L'horloge du village. Elle ne suit pas celle du mur : la nuit tombe quand la tournée est finie.
 */
final readonly class VillageDay
{
    /** On peut jouer tard sans que la journée change à minuit, au milieu d'une série. */
    private const int DAWN_HOUR = 4;
    private const string TIMEZONE = 'Europe/Paris';

    /** Le dernier lever du jour. Tout ce qui est « par jour » repart de là. */
    public function getStart(\DateTimeImmutable $now = new \DateTimeImmutable()): \DateTimeImmutable
    {
        $now = $now->setTimezone(new \DateTimeZone(self::TIMEZONE));
        $dawn = $now->setTime(self::DAWN_HOUR, 0);

        return $now < $dawn ? $dawn->modify('-1 day') : $dawn;
    }

    public function isNightFor(User $user): bool
    {
        return $user->getNightFellAt() >= $this->getStart();
    }
}
