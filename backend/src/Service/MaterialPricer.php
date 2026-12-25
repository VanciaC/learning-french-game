<?php

namespace App\Service;

use App\Entity\Material;
use App\Entity\User;

/**
 * Le prix d'une matière à cet instant. La nuit, Lucette se relève pour dépanner, et ça se paie.
 * On arrondit au sou le plus proche.
 */
final readonly class MaterialPricer
{
    private const int NIGHT_PERCENT = 120;

    public function __construct(private VillageDay $day)
    {
    }

    /**
     * @param list<string> $ownedItemCodes
     */
    public function getPrice(User $user, Material $material, array $ownedItemCodes): int
    {
        $price = $material->getPriceWith($ownedItemCodes);

        return $this->day->isNightFor($user) ? (int) round($price * self::NIGHT_PERCENT / 100) : $price;
    }
}
