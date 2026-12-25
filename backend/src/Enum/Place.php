<?php

namespace App\Enum;

enum Place: string
{
    case Bridge = 'bridge';
    case Library = 'library';
    case Radio = 'radio';
    case Gazette = 'gazette';
    case Mill = 'mill';
    case Stage = 'stage';
    case Market = 'market';
    case Cafe = 'cafe';
    case Field = 'field';
    case Academy = 'academy';

    /**
     * Ici, réviser est le but : une bonne réponse n'est pas payée à moitié.
     */
    public function isMadeForReview(): bool
    {
        return self::Field === $this;
    }
}
