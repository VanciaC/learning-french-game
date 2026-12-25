<?php

namespace App\Tests\Service;

use App\Service\VillageDay;
use PHPUnit\Framework\Attributes\TestWith;
use PHPUnit\Framework\TestCase;

class VillageDayTest extends TestCase
{
    #[TestWith(['2026-12-25 23:30', '2026-12-25 04:00'])]
    #[TestWith(['2026-12-26 03:59', '2026-12-25 04:00'])]
    #[TestWith(['2026-12-26 04:00', '2026-12-26 04:00'])]
    public function testTheDayStartsAtDawnInParis(string $now, string $start): void
    {
        $paris = new \DateTimeZone('Europe/Paris');

        self::assertEquals(
            new \DateTimeImmutable($start, $paris),
            (new VillageDay())->getStart(new \DateTimeImmutable($now, $paris)),
        );
    }
}
