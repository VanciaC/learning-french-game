<?php

namespace App\Tests\Entity;

use App\Entity\Creation;
use App\Entity\Material;
use App\Entity\Pattern;
use App\Entity\User;
use App\Enum\Color;
use App\Enum\MaterialType;
use App\Enum\SewingStep;
use App\Exception\UnexpectedStepException;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class CreationTest extends TestCase
{
    private Creation $creation;

    protected function setUp(): void
    {
        $this->creation = new Creation(
            new User(),
            new Pattern('scrunchie', 'Chouchou', 1, [SewingStep::Cutting, SewingStep::Stitching]),
            new Material('cotton', MaterialType::Fabric, 'Coton', 'Facile à coudre.', 20),
            Color::Sage,
            null,
            Color::Cream,
        );
    }

    public function testStepsFollowThePattern(): void
    {
        self::assertSame(SewingStep::Cutting, $this->creation->getCurrentStep());

        $this->creation->completeStep(SewingStep::Cutting, 80);

        self::assertSame(SewingStep::Stitching, $this->creation->getCurrentStep());
        self::assertNull($this->creation->getQuality());
    }

    #[DataProvider('provideQualities')]
    public function testQualityDependsMostlyOnTheWorstStep(int $cutting, int $stitching, int $quality): void
    {
        $this->creation->completeStep(SewingStep::Cutting, $cutting);
        $this->creation->completeStep(SewingStep::Stitching, $stitching);

        self::assertNull($this->creation->getCurrentStep());
        self::assertSame($quality, $this->creation->getQuality());
    }

    public static function provideQualities(): iterable
    {
        yield 'tout est parfait' => [100, 100, 100];
        yield 'l’étape la plus basse pèse plus' => [100, 80, 85];
        yield 'un petit défaut empêche « Joli travail »' => [100, 69, 64];
        yield 'un gros défaut empêche « Portable »' => [100, 49, 49];
        yield 'une étape complètement ratée' => [100, 0, 25];
        yield 'tout est raté' => [10, 10, 10];
    }

    public function testStepCannotBeDoneTwice(): void
    {
        $this->creation->completeStep(SewingStep::Cutting, 40);

        $this->expectException(UnexpectedStepException::class);
        $this->creation->completeStep(SewingStep::Cutting, 100);
    }
}
