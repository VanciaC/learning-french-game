<?php

namespace App\Dto;

use App\Entity\Creation;
use App\Enum\Color;
use App\Enum\SewingStep;

final readonly class CreationResponse
{
    /**
     * @param list<SewingStep> $steps
     * @param list<int>        $scores
     */
    public function __construct(
        public int $id,
        public string $pattern,
        public string $name,
        public string $fabric,
        public Color $color,
        public ?Color $accentColor,
        public Color $threadColor,
        public ?Color $buttonColor,
        public array $steps,
        public array $scores,
        public ?SewingStep $currentStep,
        public ?int $quality,
        public int $materialsValue,
        public ?int $price,
    ) {
    }

    public static function fromCreation(Creation $creation, ?int $price): self
    {
        $pattern = $creation->getPattern();

        return new self(
            $creation->getId(),
            $pattern->getCode(),
            $pattern->getName(),
            $creation->getFabric()->getCode(),
            $creation->getColor(),
            $creation->getAccentColor(),
            $creation->getThreadColor(),
            $creation->getButtonColor(),
            $pattern->getSteps(),
            $creation->getScores(),
            $creation->getCurrentStep(),
            $creation->getQuality(),
            $creation->getMaterialsValue(),
            $price,
        );
    }
}
