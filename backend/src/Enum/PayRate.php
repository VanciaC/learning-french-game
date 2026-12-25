<?php

namespace App\Enum;

/**
 * Ce que vaut une série, en % de la récompense du lieu.
 */
enum PayRate: int
{
    /** La première du jour dans ce lieu : faire le tour du village paie mieux que répéter. */
    case Full = 100;
    case Half = 50;
    case None = 0;

    public function apply(float $coins): int
    {
        return (int) round($coins * $this->value / 100);
    }
}
