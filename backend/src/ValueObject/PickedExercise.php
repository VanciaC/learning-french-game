<?php

namespace App\ValueObject;

use App\Entity\Exercise;

final readonly class PickedExercise
{
    public function __construct(
        public Exercise $exercise,
        public bool $isNew,
    ) {
    }
}
