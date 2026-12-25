<?php

namespace App\Service;

use App\Entity\Quest;
use App\Entity\User;
use App\ValueObject\PickedExercise;

/**
 * Une façon de composer une série. Chaque sorte de lieu a la sienne.
 */
interface ExercisePicker
{
    public const int SERIES_SIZE = 6;

    /**
     * @return PickedExercise[] vide s'il n'y a rien à proposer
     */
    public function pick(User $user, Quest $quest): array;
}
