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

    public function testQualityIsTheAverageOfTheSteps(): void
    {
        $this->creation->completeStep(SewingStep::Cutting, 80);
        $this->creation->completeStep(SewingStep::Stitching, 95);

        self::assertNull($this->creation->getCurrentStep());
        self::assertSame(88, $this->creation->getQuality());
    }

    public function testStepCannotBeDoneTwice(): void
    {
        $this->creation->completeStep(SewingStep::Cutting, 40);

        $this->expectException(UnexpectedStepException::class);
        $this->creation->completeStep(SewingStep::Cutting, 100);
    }
}
