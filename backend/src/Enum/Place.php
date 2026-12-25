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

    /**
     * L'examen blanc fait la synthèse de tout le village : une fois par jour, de jour comme de nuit.
     */
    public function isExam(): bool
    {
        return self::Academy === $this;
    }

    /**
     * La tournée du jour passe par les lieux où l'on apprend. Réviser et passer l'examen restent libres.
     */
    public function isPartOfRound(): bool
    {
        return !$this->isMadeForReview() && !$this->isExam();
    }

    public function getPaidSeriesPerDay(): int
    {
        return $this->isExam() ? 1 : 3;
    }
}
