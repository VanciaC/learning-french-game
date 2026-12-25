<?php

namespace App\Service;

use App\Entity\Quest;
use App\Enum\Place;

/**
 * Le seul endroit qui sait quel lieu compose ses séries de quelle façon.
 */
final readonly class PickerSelector
{
    public function __construct(
        private BankPicker $bank,
        private MistakePicker $mistakes,
    ) {
    }

    public function select(Quest $quest): ExercisePicker
    {
        return match ($quest->getActivity()->getPlace()) {
            Place::Field => $this->mistakes,
            default => $this->bank,
        };
    }
}
