<?php

namespace App\Tests\Service;

use App\Entity\Exercise;
use App\Entity\Quest;
use App\Entity\User;
use App\Repository\ExerciseRepository;
use App\Repository\SeriesExerciseRepository;
use App\Service\ExercisePicker;
use App\Service\ThemeAnalyzer;
use App\ValueObject\ExerciseContent;
use App\ValueObject\PickedExercise;
use PHPUnit\Framework\TestCase;

class ExercisePickerTest extends TestCase
{
    private const array THEMES = ['cause', 'condition', 'goal', 'time', 'addition'];

    public function testGivesMoreOfTheThemeThatIsMissed(): void
    {
        // Les exercices 1, 6 et 11 travaillent « condition ».
        $picked = $this->pick([1 => false, 6 => false, 11 => false, 0 => true, 5 => true, 10 => true]);

        $themes = array_map(fn (PickedExercise $pick) => $pick->exercise->getTheme(), $picked);

        self::assertGreaterThanOrEqual(2, array_count_values($themes)['condition']);
    }

    public function testNeverAsksTheSameConnectorTwiceInASeries(): void
    {
        $answers = array_map(fn (PickedExercise $pick) => $pick->exercise->getAnswer(), $this->pick([]));

        self::assertCount(6, array_unique($answers));
    }

    public function testNewSentencesComeFirstEvenWithTheSameConnector(): void
    {
        // Les exercices 0 et 20 sont les seuls jamais vus, et ils ont le même connecteur.
        $results = array_fill(0, 40, true);
        unset($results[0], $results[20]);

        $new = array_filter($this->pick($results), fn (PickedExercise $pick) => $pick->isNew);

        self::assertCount(2, $new);
    }

    public function testSentencesSeenRecentlyWait(): void
    {
        // Tout est réussi, dans l'ordre : les derniers numéros sont les plus récents.
        $picked = $this->pick(array_fill(0, 40, true));

        foreach ($picked as $pick) {
            self::assertLessThan(20, $pick->exercise->getId());
            self::assertFalse($pick->isNew);
        }
    }

    /**
     * @param array<int, bool> $results numéro de l'exercice => bonne réponse ?
     *
     * @return PickedExercise[]
     */
    private function pick(array $results): array
    {
        $quest = $this->createStub(Quest::class);

        $bank = array_map(fn (int $id) => $this->createExercise($quest, $id), range(0, 39));
        $exercises = $this->createStub(ExerciseRepository::class);
        $exercises->method('findBy')->willReturn($bank);

        $answers = [];
        foreach ($results as $id => $correct) {
            $answers[] = ['exerciseId' => $id, 'theme' => self::THEMES[$id % 5], 'correct' => $correct];
        }
        $seriesExercises = $this->createStub(SeriesExerciseRepository::class);
        $seriesExercises->method('findAnswers')->willReturn($answers);

        return (new ExercisePicker($exercises, $seriesExercises, new ThemeAnalyzer()))->pick(new User(), $quest);
    }

    private function createExercise(Quest $quest, int $id): Exercise
    {
        // Deux phrases par connecteur : 0 et 20, 1 et 21…
        $content = new ExerciseContent(self::THEMES[$id % 5], '___', 'connecteur '.$id % 20, [], '', '');
        $exercise = new Exercise($quest, 'test-'.$id, $content);
        (new \ReflectionProperty(Exercise::class, 'id'))->setValue($exercise, $id);

        return $exercise;
    }
}
