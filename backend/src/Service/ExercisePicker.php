<?php

namespace App\Service;

use App\Entity\Exercise;
use App\Entity\Quest;
use App\Entity\User;
use App\Repository\ExerciseRepository;
use App\Repository\SeriesExerciseRepository;
use App\ValueObject\PickedExercise;

final readonly class ExercisePicker
{
    public const int SERIES_SIZE = 6;
    private const int WEAK_THEME_SIZE = 2;

    public function __construct(
        private ExerciseRepository $exercises,
        private SeriesExerciseRepository $seriesExercises,
        private ThemeAnalyzer $themes,
    ) {
    }

    /**
     * Compose une série différente à chaque fois, avec un peu plus de ce que la joueuse rate.
     *
     * @return PickedExercise[]
     */
    public function pick(User $user, Quest $quest): array
    {
        $exercises = $this->exercises->findBy(['quest' => $quest]);
        $answers = $this->seriesExercises->findAnswers($user, $quest);
        $lastResults = $this->getLastResults($answers);

        $sorted = $this->sort($exercises, $lastResults, $this->themes->findWeakest($answers));
        $picked = $this->choose($sorted);

        return array_map(
            fn (Exercise $exercise) => new PickedExercise($exercise, !isset($lastResults[$exercise->getId()])),
            $picked,
        );
    }

    /**
     * Le premier exercice décide. S'il a un texte, la série est faite des questions de ce texte, dans l'ordre.
     *
     * @param Exercise[] $sorted
     *
     * @return Exercise[]
     */
    private function choose(array $sorted): array
    {
        $document = ($sorted[0] ?? null)?->getDocument();

        if (null === $document) {
            $picked = array_slice($sorted, 0, self::SERIES_SIZE);
            shuffle($picked);

            return $picked;
        }

        $questions = array_filter($sorted, fn (Exercise $exercise) => $exercise->getDocument() === $document);
        usort($questions, fn (Exercise $a, Exercise $b) => $a->getCode() <=> $b->getCode());

        return $questions;
    }

    /**
     * @param list<array{exerciseId: int, theme: string, correct: bool}> $answers
     *
     * @return array<int, bool> rangé du plus anciennement vu au plus récent
     */
    private function getLastResults(array $answers): array
    {
        $results = [];
        foreach ($answers as ['exerciseId' => $id, 'correct' => $correct]) {
            // On retire puis on remet, pour que l'exercice passe à la fin.
            unset($results[$id]);
            $results[$id] = $correct;
        }

        return $results;
    }

    /**
     * D'abord les jamais faits, puis les ratés, puis les réussis qu'on n'a pas vus depuis longtemps.
     *
     * @param Exercise[]       $exercises
     * @param array<int, bool> $lastResults
     *
     * @return Exercise[]
     */
    private function sort(array $exercises, array $lastResults, ?string $weakTheme): array
    {
        $succeededIds = array_keys(array_filter($lastResults));
        $oldIds = array_slice($succeededIds, 0, max(self::SERIES_SIZE, intdiv(count($succeededIds), 2)));

        shuffle($exercises);

        $new = $failed = $old = $recent = [];
        foreach ($exercises as $exercise) {
            $id = $exercise->getId();

            match (true) {
                !isset($lastResults[$id]) => $new[] = $exercise,
                !$lastResults[$id] => $failed[] = $exercise,
                in_array($id, $oldIds, true) => $old[] = $exercise,
                default => $recent[] = $exercise,
            };
        }

        // Groupe par groupe : une phrase jamais vue passe avant une ratée, même si son connecteur se répète.
        $sorted = [];
        foreach ([$new, $failed, $old, $recent] as $group) {
            $group = $this->putWeakThemeFirst($group, $weakTheme);
            $sorted = [...$sorted, ...$this->putRepeatedConnectorsLast($group, $sorted)];
        }

        return $sorted;
    }

    /**
     * @param Exercise[] $exercises
     *
     * @return Exercise[]
     */
    private function putWeakThemeFirst(array $exercises, ?string $weakTheme): array
    {
        $weak = array_filter($exercises, fn (Exercise $exercise) => $exercise->getTheme() === $weakTheme);
        $first = array_slice($this->putRepeatedConnectorsLast($weak), 0, self::WEAK_THEME_SIZE);
        $others = array_filter($exercises, fn (Exercise $exercise) => !in_array($exercise, $first, true));

        return [...$first, ...$others];
    }

    /**
     * Deux phrases avec le même connecteur dans une série, la seconde serait trop facile.
     *
     * @param Exercise[] $exercises
     * @param Exercise[] $alreadyPicked
     *
     * @return Exercise[]
     */
    private function putRepeatedConnectorsLast(array $exercises, array $alreadyPicked = []): array
    {
        $used = [];
        foreach ($alreadyPicked as $exercise) {
            $used[mb_strtolower($exercise->getAnswer())] = true;
        }

        $unique = $repeated = [];
        foreach ($exercises as $exercise) {
            $connector = mb_strtolower($exercise->getAnswer());

            if (isset($used[$connector])) {
                $repeated[] = $exercise;
            } else {
                $unique[] = $exercise;
                $used[$connector] = true;
            }
        }

        return [...$unique, ...$repeated];
    }
}
