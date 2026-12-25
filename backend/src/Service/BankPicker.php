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
 * Les lieux ordinaires : on puise dans la réserve d'exercices du lieu.
 */
final readonly class BankPicker implements ExercisePicker
{
    private const int WEAK_THEME_SIZE = 2;

    public function __construct(
        private ExerciseRepository $exercises,
        private SeriesExerciseRepository $seriesExercises,
        private ThemeAnalyzer $themes,
    ) {
    }

    /**
     * Compose une série différente à chaque fois, avec un peu plus de ce que la joueuse rate.
     */
    public function pick(User $user, Quest $quest): array
    {
        return $this->compose($user, $quest, fn (array $sorted) => $sorted[0] ?? null);
    }

    /**
     * Pour l'examen : la série part d'une question où l'on rédige, si le lieu en a une.
     *
     * @return list<PickedExercise>
     */
    public function pickForExam(User $user, Quest $quest): array
    {
        return $this->compose($user, $quest, fn (array $sorted) => array_find(
            $sorted,
            fn (Exercise $exercise) => null !== $exercise->getRubric(),
        ) ?? $sorted[0] ?? null);
    }

    /**
     * @param \Closure(Exercise[]): ?Exercise $chooseFirst
     *
     * @return list<PickedExercise>
     */
    private function compose(User $user, Quest $quest, \Closure $chooseFirst): array
    {
        $exercises = $this->exercises->findBy(['quest' => $quest]);
        $answers = $this->seriesExercises->findAnswers($user, $quest);
        $history = AnswerHistory::fromAnswers($answers);

        $sorted = $this->sort($exercises, $history, $this->themes->findWeakest($answers));
        $picked = $this->choose($sorted, $chooseFirst($sorted));

        return array_map(
            fn (Exercise $exercise) => new PickedExercise($exercise, !$history->hasSeen($exercise->getId())),
            $picked,
        );
    }

    /**
     * Le premier exercice décide. S'il a un texte, la série est faite des questions de ce texte, dans l'ordre.
     * S'il n'en a pas, les autres n'en ont pas non plus : une question sortie de son texte ne voudrait rien dire.
     * Un long texte a plusieurs séries de questions : on donne celle où se trouve le premier exercice.
     *
     * @param Exercise[] $sorted
     *
     * @return Exercise[]
     */
    private function choose(array $sorted, ?Exercise $first): array
    {
        $document = $first?->getDocument();

        if (null === $document) {
            $alone = array_filter($sorted, fn (Exercise $exercise) => null === $exercise->getDocument());
            $others = array_filter($alone, fn (Exercise $exercise) => $exercise !== $first);
            $picked = array_slice([...array_filter([$first]), ...$others], 0, self::SERIES_SIZE);
            shuffle($picked);

            return $picked;
        }

        $questions = array_filter($sorted, fn (Exercise $exercise) => $exercise->getDocument() === $document);
        usort($questions, fn (Exercise $a, Exercise $b) => $a->getCode() <=> $b->getCode());

        $position = (int) array_search($first, $questions, true);

        return array_chunk($questions, self::SERIES_SIZE)[intdiv($position, self::SERIES_SIZE)];
    }

    /**
     * D'abord les jamais faits, puis les ratés, puis les réussis qu'on n'a pas vus depuis longtemps.
     *
     * @param Exercise[] $exercises
     *
     * @return Exercise[]
     */
    private function sort(array $exercises, AnswerHistory $history, ?string $weakTheme): array
    {
        $succeededIds = $history->getSucceededIds();
        $missedIds = $history->getMissedIds();
        $oldIds = array_slice($succeededIds, 0, max(self::SERIES_SIZE, intdiv(count($succeededIds), 2)));

        shuffle($exercises);

        $new = $failed = $old = $recent = [];
        foreach ($exercises as $exercise) {
            $id = $exercise->getId();

            match (true) {
                !$history->hasSeen($id) => $new[] = $exercise,
                in_array($id, $missedIds, true) => $failed[] = $exercise,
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
