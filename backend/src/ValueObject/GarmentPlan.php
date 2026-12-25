<?php

namespace App\ValueObject;

use App\Entity\Creation;
use App\Entity\Material;
use App\Entity\Pattern;
use App\Enum\Color;
use App\Exception\MissingButtonColorException;

/**
 * Ce que la joueuse a choisi : un modèle, un tissu et des couleurs qui vont ensemble.
 */
final readonly class GarmentPlan
{
    /** Toujours null pour un modèle sans boutons. */
    public ?Color $buttonColor;

    public function __construct(
        public Pattern $pattern,
        public Material $fabric,
        public Color $color,
        public ?Color $accentColor,
        public Color $threadColor,
        ?Color $buttonColor,
    ) {
        if ($pattern->hasButtons() && null === $buttonColor) {
            throw new MissingButtonColorException();
        }

        $this->buttonColor = $pattern->hasButtons() ? $buttonColor : null;
    }

    /** Ce qui avait été choisi pour un vêtement déjà commencé. */
    public static function fromCreation(Creation $creation): self
    {
        return new self(
            $creation->getPattern(),
            $creation->getFabric(),
            $creation->getColor(),
            $creation->getAccentColor(),
            $creation->getThreadColor(),
            $creation->getButtonColor(),
        );
    }
}
