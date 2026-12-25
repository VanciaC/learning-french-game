<?php

namespace App\Tests\Service;

use App\Entity\Activity;
use App\Entity\Course;
use App\Entity\Exercise;
use App\Entity\Quest;
use App\Entity\Series;
use App\Entity\User;
use App\Enum\Difficulty;
use App\Enum\PayRate;
use App\Enum\Place;
use App\Service\SeriesPricer;
use App\ValueObject\ExerciseContent;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class SeriesPricerTest extends TestCase
{
    #[DataProvider('provideSeries')]
    public function testPrice(int $correctCount, bool $isNew, PayRate $rate, int $expectedPrice): void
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

        self::assertSame($expectedPrice, (new SeriesPricer())->getPrice($series, $rate));
    }

    /**
     * @return iterable<string, array{int, bool, PayRate, int}>
     */
    public static function provideSeries(): iterable
    {
        yield 'tout juste' => [6, true, PayRate::Full, 20];
        yield 'la moitié juste' => [3, true, PayRate::Full, 10];
        yield 'tout faux' => [0, true, PayRate::Full, 0];
        yield 'tout juste, déjà vu' => [6, false, PayRate::Full, 10];
        yield 'tout juste, plus tard dans la journée' => [6, true, PayRate::Half, 10];
        yield 'déjà vu, plus tard dans la journée' => [6, false, PayRate::Half, 5];
        yield 'tout juste, de nuit' => [6, false, PayRate::None, 0];
        yield 'nouvelles phrases, de nuit' => [6, true, PayRate::None, 0];
    }
}
