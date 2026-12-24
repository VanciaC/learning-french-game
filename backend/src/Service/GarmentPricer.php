<?php

namespace App\Service;

use App\Entity\Creation;

/**
 * Le prix d'un vêtement : la valeur de ses matières, multipliée selon sa qualité.
 */
final readonly class GarmentPricer
{
    /** Qualité minimale => prix, en % de la valeur des matières. Les mêmes paliers que quality.ts. */
    private const RATES = [
        90 => 160,
        80 => 140,
        65 => 120,
        50 => 100,
        35 => 70,
        20 => 50,
        0 => 30,
    ];
    private const MANNEQUIN_CODE = 'mannequin';
    private const MANNEQUIN_RATE = 110;

    /**
     * @param list<string> $ownedItemCodes
     *
     * @return int|null null tant que le vêtement n'est pas fini
     */
    public function getPrice(Creation $creation, array $ownedItemCodes): ?int
    {
        $quality = $creation->getQuality();
        if (null === $quality) {
            return null;
        }

        $price = $creation->getMaterialsValue() * $this->getRate($quality) / 100;

        if (in_array(self::MANNEQUIN_CODE, $ownedItemCodes, true)) {
            $price = $price * self::MANNEQUIN_RATE / 100;
        }

        return (int) round($price);
    }

    private function getRate(int $quality): int
    {
        foreach (self::RATES as $minimum => $rate) {
            if ($quality >= $minimum) {
                return $rate;
            }
        }

        throw new \LogicException('Une qualité ne peut pas être négative.');
    }
}
