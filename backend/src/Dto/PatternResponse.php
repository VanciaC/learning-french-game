<?php

namespace App\Dto;

use App\Entity\Pattern;
use App\Enum\SewingStep;

final readonly class PatternResponse
{
    /**
     * @param list<SewingStep> $steps
     */
    public function __construct(
        public int $id,
        public string $code,
        public string $name,
        public int $spools,
        public int $buttons,
        public array $steps,
        public ?string $lockedBy,
    ) {
    }

    /**
     * @param list<string> $ownedItemCodes
     */
    public static function fromPattern(Pattern $pattern, array $ownedItemCodes): self
    {
        return new self(
            $pattern->getId(),
            $pattern->getCode(),
            $pattern->getName(),
            $pattern->getSpools(),
            $pattern->getButtons(),
            $pattern->getSteps(),
            $pattern->isUnlockedWith($ownedItemCodes) ? null : $pattern->getRequiredItem()?->getName(),
        );
    }
}
