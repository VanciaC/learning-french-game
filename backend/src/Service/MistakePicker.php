<?php

namespace App\Service;

use App\Entity\Exercise;
use App\Entity\Quest;
use App\Entity\User;
use App\Repository\ExerciseRepository;
use App\Repository\SeriesExerciseRepository;
use App\ValueObject\AnswerHistory;
use App\ValueObject\PickedExercise;

/**
 * Le champ des révisions : les erreurs de tous les lieux reviennent, jusqu'à la bonne réponse.
 */
final readonly class MistakePicker implements ExercisePicker
{
    public function __construct(
        private ExerciseRepository $exercises,
        private SeriesExerciseRepository $seriesExercises,
    ) {
    }

    public function pick(User $user, Quest $quest): array
    {
        $answers = $this->seriesExercises->findCourseAnswers($user, $quest->getActivity()->getCourse());
        // Les plus vieilles d'abord : ce sont celles qu'on est en train d'oublier.
        $ids = array_slice(AnswerHistory::fromAnswers($answers)->getMissedIds(), 0, self::SERIES_SIZE);

        $missed = $this->exercises->findBy(['id' => $ids]);
        shuffle($missed);

        return array_map(fn (Exercise $exercise) => new PickedExercise($exercise, isNew: false), $missed);
    }
}
