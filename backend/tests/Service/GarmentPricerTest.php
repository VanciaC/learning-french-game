<?php

namespace App\Tests\Service;

use App\Entity\Creation;
use App\Entity\Material;
use App\Entity\Pattern;
use App\Entity\User;
use App\Enum\Color;
use App\Enum\MaterialType;
use App\Enum\SewingStep;
use App\Service\GarmentPricer;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class GarmentPricerTest extends TestCase
{
    /**
     * @param list<string> $ownedItemCodes
     */
    #[DataProvider('providePrices')]
    public function testPriceFollowsTheQuality(int $score, array $ownedItemCodes, int $price): void
    {
        $creation = $this->createGarment();
        $creation->completeStep(SewingStep::Weaving, $score);

        self::assertSame($price, (new GarmentPricer())->getPrice($creation, $ownedItemCodes));
    }

    public static function providePrices(): iterable
    {
        yield 'chef-d’œuvre' => [90, [], 160];
        yield 'superbe' => [89, [], 140];
        yield 'joli travail' => [70, [], 120];
        yield 'portable, au prix des matières' => [64, [], 100];
        yield 'bancal, vendu à perte' => [49, [], 70];
        yield 'raté' => [20, [], 50];
        yield 'catastrophe' => [0, [], 30];
        yield 'le mannequin ajoute 10 %' => [90, ['mannequin'], 176];
    }

    public function testUnfinishedGarmentHasNoPrice(): void
    {
        self::assertNull((new GarmentPricer())->getPrice($this->createGarment(), []));
    }

    private function createGarment(): Creation
    {
        return new Creation(
            new User(),
            new Pattern('blanket', 'Plaid tissé', 3, [SewingStep::Weaving]),
            new Material('cotton', MaterialType::Fabric, 'Coton', 'Facile à coudre.', 20),
            Color::Sage,
            null,
            Color::Cream,
            materialsValue: 100,
        );
    }
}
