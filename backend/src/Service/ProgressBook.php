<?php

namespace App\Service;

use App\Dto\ThemeResponse;
use App\Entity\Course;
use App\Entity\User;
use App\Repository\ExerciseRepository;
use App\Repository\SeriesExerciseRepository;
use App\ValueObject\ThemeResult;

/**
 * Le carnet : tous les thèmes du parcours, même ceux que la joueuse n'a jamais vus.
 */
final readonly class ProgressBook
{
    public function __construct(
        private ExerciseRepository $exercises,
        private SeriesExerciseRepository $seriesExercises,
        private ThemeAnalyzer $themes,
    ) {
    }

    /**
     * @return list<ThemeResponse>
     */
    public function read(User $user, Course $course): array
    {
        $answersByPlace = [];
        foreach ($this->seriesExercises->findCourseAnswers($user, $course) as $answer) {
            $answersByPlace[$answer['place']->value][] = $answer;
        }

        // Lieu par lieu : la culture du café n'est pas celle du marché.
        $results = array_map($this->themes->analyze(...), $answersByPlace);

        return array_map(
            fn (array $row) => ThemeResponse::fromResult(
                $row['place'],
                $row['theme'],
                $results[$row['place']->value][$row['theme']] ?? new ThemeResult(),
            ),
            $this->exercises->findCourseThemes($course),
        );
    }
}
