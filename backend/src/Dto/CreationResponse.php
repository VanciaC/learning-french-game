<?php

namespace App\Dto;

use App\Entity\Creation;
use App\Enum\Color;
use App\Enum\SewingStep;

final readonly class CreationResponse
{
    /**
     * @param list<SewingStep> $steps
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
        public ?SewingStep $currentStep,
        public ?int $quality,
    ) {
    }

    public static function fromCreation(Creation $creation): self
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
            $creation->getCurrentStep(),
            $creation->getQuality(),
        );
    }
}
