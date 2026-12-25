<?php

namespace App\Tests\Service;

use App\Entity\Activity;
use App\Entity\Course;
use App\Entity\Exercise;
use App\Entity\Quest;
use App\Entity\Series;
use App\Entity\User;
use App\Enum\Difficulty;
use App\Enum\Place;
use App\Service\SeriesPricer;
use App\ValueObject\ExerciseContent;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class SeriesPricerTest extends TestCase
{
    #[DataProvider('provideSeries')]
    public function testPrice(int $correctCount, bool $isNew, bool $paysReview, int $expectedPrice): void
    {
        // 10 minutes de pratique : la quête vaut 20 sous.
        $activity = new Activity(new Course('test', 'fr', 'C1', 'DALF'), Place::Bridge, 'Test', 10, Difficulty::Practice, 1);
        $quest = new Quest($activity, 'Test', 'Test');
        $series = new Series(new User(), $quest);

        for ($i = 0; $i < 6; ++$i) {
            $series->add(new Exercise($quest, 'test-'.$i, new ExerciseContent('cause', '___', 'oui', ['non'], '', '')), $isNew);
        }

        foreach ($series->getExercises() as $i => $item) {
            $item->answer($i < $correctCount ? 'oui' : 'non');
        }

        self::assertSame($expectedPrice, (new SeriesPricer())->getPrice($series, $paysReview));
    }

    /**
     * @return iterable<string, array{int, bool, bool, int}>
     */
    public static function provideSeries(): iterable
    {
        yield 'tout juste' => [6, true, true, 20];
        yield 'la moitié juste' => [3, true, true, 10];
        yield 'tout faux' => [0, true, true, 0];
        yield 'tout juste, déjà vu' => [6, false, true, 10];
        yield 'tout juste, révision plus payée' => [6, false, false, 0];
        yield 'nouvelles phrases, révision plus payée' => [6, true, false, 20];
    }
}
