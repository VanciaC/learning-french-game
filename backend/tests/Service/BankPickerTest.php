<?php

namespace App\Tests\Service;

use App\Entity\Document;
use App\Entity\Exercise;
use App\Entity\Quest;
use App\Entity\User;
use App\Repository\ExerciseRepository;
use App\Repository\SeriesExerciseRepository;
use App\Service\BankPicker;
use App\Service\ThemeAnalyzer;
use App\ValueObject\ExerciseContent;
use App\ValueObject\PickedExercise;
use App\ValueObject\Rubric;
use PHPUnit\Framework\TestCase;

class BankPickerTest extends TestCase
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

    public function testASeriesAsksEveryQuestionOfASingleText(): void
    {
        // Le premier texte est déjà lu : on attend le second, avec ses questions dans l'ordre.
        $texts = [new Document('text-1', '', '', []), new Document('text-2', '', '', [])];
        $quest = $this->createStub(Quest::class);
        $bank = array_map(fn (int $id) => $this->createExercise($quest, $id, $texts[intdiv($id, 6)]), range(0, 11));

        $picked = $this->pick(array_fill(0, 6, false), $bank);

        self::assertSame(range(6, 11), array_map(fn (PickedExercise $pick) => $pick->exercise->getId(), $picked));
    }

    public function testALongTextIsWorkedOnInSeveralSeries(): void
    {
        // Douze questions sur le même texte, et les six premières sont faites : on attend les six suivantes.
        $quest = $this->createStub(Quest::class);
        $text = new Document('text-1', '', '', []);
        $bank = array_map(fn (int $id) => $this->createExercise($quest, $id, $text), range(0, 11));

        $picked = $this->pick(array_fill(0, 6, true), $bank);

        self::assertSame(range(6, 11), array_map(fn (PickedExercise $pick) => $pick->exercise->getId(), $picked));
    }

    public function testAQuestionNeverComesWithoutItsText(): void
    {
        // Six questions sans texte, et six sur un texte déjà lu : la série ne mélange pas les deux.
        $quest = $this->createStub(Quest::class);
        $text = new Document('text-1', '', '', []);
        $bank = array_map(fn (int $id) => $this->createExercise($quest, $id, $id < 6 ? $text : null), range(0, 11));

        $picked = $this->pick(array_fill(0, 7, false), $bank);

        foreach ($picked as $pick) {
            self::assertNull($pick->exercise->getDocument());
        }
    }

    public function testTheExamPrefersATextWhereThePlayerWrites(): void
    {
        // Seul le troisième texte a une question ouverte. En série ordinaire, le hasard décide.
        $quest = $this->createStub(Quest::class);
        $texts = array_map(fn (int $number) => new Document('text-'.$number, '', '', []), range(0, 2));
        $rubric = new Rubric(1, [['label' => 'une idée', 'clues' => ['idée']]]);
        $bank = array_map(
            fn (int $id) => $this->createExercise($quest, $id, $texts[intdiv($id, 6)], 17 === $id ? $rubric : null),
            range(0, 17),
        );

        $picked = $this->createPicker([], $bank)->pickForExam(new User(), $quest);

        self::assertSame(range(12, 17), array_map(fn (PickedExercise $pick) => $pick->exercise->getId(), $picked));
    }

    public function testTheExamAlwaysHasAWrittenQuestionWithoutAText(): void
    {
        $quest = $this->createStub(Quest::class);
        $rubric = new Rubric(1, [['label' => 'une idée', 'clues' => ['idée']]]);
        $bank = array_map(fn (int $id) => $this->createExercise($quest, $id, null, 39 === $id ? $rubric : null), range(0, 39));

        $picked = $this->createPicker([], $bank)->pickForExam(new User(), $quest);

        self::assertCount(6, $picked);
        self::assertContains(39, array_map(fn (PickedExercise $pick) => $pick->exercise->getId(), $picked));
    }

    /**
     * @param array<int, bool> $results numéro de l'exercice => bonne réponse ?
     * @param Exercise[]|null  $bank
     *
     * @return PickedExercise[]
     */
    private function pick(array $results, ?array $bank = null): array
    {
        $quest = $this->createStub(Quest::class);
        $bank ??= array_map(fn (int $id) => $this->createExercise($quest, $id), range(0, 39));

        return $this->createPicker($results, $bank)->pick(new User(), $quest);
    }

    /**
     * @param array<int, bool> $results
     * @param Exercise[]       $bank
     */
    private function createPicker(array $results, array $bank): BankPicker
    {
        $exercises = $this->createStub(ExerciseRepository::class);
        $exercises->method('findBy')->willReturn($bank);

        $answers = [];
        foreach ($results as $id => $correct) {
            $answers[] = ['exerciseId' => $id, 'theme' => self::THEMES[$id % 5], 'correct' => $correct];
        }
        $seriesExercises = $this->createStub(SeriesExerciseRepository::class);
        $seriesExercises->method('findAnswers')->willReturn($answers);

        return new BankPicker($exercises, $seriesExercises, new ThemeAnalyzer());
    }

    private function createExercise(Quest $quest, int $id, ?Document $document = null, ?Rubric $rubric = null): Exercise
    {
        // Deux phrases par connecteur : 0 et 20, 1 et 21…
        $content = new ExerciseContent(self::THEMES[$id % 5], '___', 'connecteur '.$id % 20, [], '', '', $document, $rubric);
        $exercise = new Exercise($quest, sprintf('test-%02d', $id), $content);
        (new \ReflectionProperty(Exercise::class, 'id'))->setValue($exercise, $id);

        return $exercise;
    }
}
