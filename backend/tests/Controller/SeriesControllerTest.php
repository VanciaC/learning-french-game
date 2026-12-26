<?php

namespace App\Tests\Controller;

use App\Entity\Exercise;
use App\Entity\Quest;
use App\Entity\Series;
use App\Entity\User;
use App\Enum\Place;
use App\Service\ExerciseImporter;
use App\ValueObject\ExerciseContent;
use App\ValueObject\Rubric;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class SeriesControllerTest extends WebTestCase
{
    private const string DAY_URI = '/api/courses/fr-c1/day';
    private const int SERIES_SIZE = 6;
    /** Le même nombre que dans SeriesAllowance. */
    private const int SERIES_PER_DAY = 3;

    private KernelBrowser $client;
    private string $token;
    private int $questId;
    private string $seriesUri;

    /** @var array<int, string> */
    private array $solutions = [];

    protected function setUp(): void
    {
        $this->client = static::createClient();
        $em = static::getContainer()->get(EntityManagerInterface::class);

        $em->createQuery('DELETE FROM '.User::class.' u')->execute();

        $this->token = $this->createPlayer('joueuse@example.com');

        // La première quête est celle du pont.
        $this->questId = $this->send('GET', '/api/courses/fr-c1/quests')[0]['id'];
        $this->seriesUri = '/api/quests/'.$this->questId.'/series';

        foreach ($this->findExercises() as $exercise) {
            $this->solutions[$exercise->getId()] = $exercise->getAnswer();
        }
    }

    public function testNoSeriesBeforeStarting(): void
    {
        self::assertSame(['series' => null, 'paidSeriesLeft' => self::SERIES_PER_DAY], $this->send('GET', $this->seriesUri));
    }

    public function testStartGivesSixNewExercisesWithoutTheSolution(): void
    {
        $series = $this->start();

        self::assertResponseStatusCodeSame(201);
        self::assertFalse($series['finished']);
        self::assertCount(6, $series['exercises']);

        foreach ($series['exercises'] as $exercise) {
            self::assertTrue($exercise['isNew']);
            self::assertCount(4, $exercise['choices']);
            self::assertNull($exercise['solution']);
            self::assertNull($exercise['explanation']);
            self::assertNull($exercise['source']);
        }
    }

    public function testStartedSeriesCanBeResumed(): void
    {
        $series = $this->start();

        self::assertSame($series, $this->send('GET', $this->seriesUri)['series']);
    }

    public function testCannotStartAnotherSeriesBeforeTheEnd(): void
    {
        $this->start();
        $this->start();

        self::assertResponseStatusCodeSame(409);
    }

    public function testAnswerRevealsTheSolution(): void
    {
        $series = $this->start();
        $id = $series['exercises'][0]['id'];

        $exercise = $this->answer($series, $id, $this->wrongAnswer($series['exercises'][0]))['series']['exercises'][0];

        self::assertResponseIsSuccessful();
        self::assertFalse($exercise['correct']);
        self::assertSame($this->solutions[$id], $exercise['solution']);
        self::assertNotEmpty($exercise['explanation']);
        self::assertStringStartsWith('https://', $exercise['source']);
    }

    public function testOnlyTheFirstAnswerCounts(): void
    {
        $series = $this->start();
        $id = $series['exercises'][0]['id'];

        $this->answer($series, $id, $this->wrongAnswer($series['exercises'][0]));
        $this->answer($series, $id, $this->solutions[$id]);

        self::assertResponseStatusCodeSame(409);
    }

    public function testAnswerMustBeOneOfTheChoices(): void
    {
        $series = $this->start();

        $this->answer($series, $series['exercises'][0]['id'], 'n’importe quoi');

        self::assertResponseStatusCodeSame(422);
    }

    public function testCannotAnswerTheSeriesOfSomeoneElse(): void
    {
        $series = $this->start();
        $id = $series['exercises'][0]['id'];
        $this->token = $this->createPlayer('autre@example.com');

        $this->answer($series, $id, $this->solutions[$id]);

        self::assertResponseStatusCodeSame(404);
    }

    public function testFinishedSeriesPaysAndCompletesTheQuest(): void
    {
        $response = $this->play($this->start());

        self::assertTrue($response['series']['finished']);
        self::assertSame(20, $response['series']['coinsEarned']);
        self::assertSame(20, $response['coins']);
        self::assertTrue($this->send('GET', '/api/courses/fr-c1/quests')[0]['completed']);
    }

    public function testMissedExercisesComeBackOnceTheBankIsEmpty(): void
    {
        $seen = [];
        $missedId = null;

        for ($i = 0; $i < intdiv(count($this->solutions), self::SERIES_SIZE); ++$i) {
            $this->sleepUntilTomorrow();
            $series = $this->start();
            $ids = array_column($series['exercises'], 'id');

            self::assertSame([], array_intersect($seen, $ids), 'Un exercice est revenu trop tôt');
            $seen = [...$seen, ...$ids];

            $missedId ??= $ids[0];
            $this->play($series, $missedId);
        }
        $this->sleepUntilTomorrow();

        $series = $this->start();

        self::assertContains($missedId, array_column($series['exercises'], 'id'));
        self::assertNotContains(true, array_column($series['exercises'], 'isNew'));
        self::assertSame(10, $this->play($series)['series']['coinsEarned']);
    }

    public function testThePlaceClosesAfterThreeSeriesUntilTomorrow(): void
    {
        $coins = $left = [];
        for ($i = 0; $i < self::SERIES_PER_DAY; ++$i) {
            $response = $this->play($this->start());
            $coins[] = $response['series']['coinsEarned'];
            $left[] = $response['paidSeriesLeft'];
        }
        self::assertSame([20, 10, 10], $coins);
        self::assertSame([2, 1, 0], $left);

        // La nuit n'est pas tombée : ni série payée, ni entraînement ici.
        $this->start();
        self::assertResponseStatusCodeSame(409);

        // Seul ce lieu est fermé.
        $quests = $this->send('GET', '/api/courses/fr-c1/quests');
        self::assertSame([0, self::SERIES_PER_DAY], [$quests[0]['paidSeriesLeft'], $quests[1]['paidSeriesLeft']]);

        $this->sleepUntilTomorrow();

        self::assertSame(self::SERIES_PER_DAY, $this->send('GET', $this->seriesUri)['paidSeriesLeft']);
        self::assertSame(20, $this->play($this->start())['series']['coinsEarned']);
    }

    public function testNightFallsWhenThePlayerWantsOnceEveryPlaceIsVisited(): void
    {
        self::assertFalse($this->day()['isNight']);
        // Le champ et l'académie ne comptent pas dans la tournée.
        self::assertEqualsCanonicalizing(
            ['bridge', 'library', 'radio', 'gazette', 'mill', 'stage', 'market', 'cafe'],
            $this->day()['placesLeft'],
        );

        $this->visitEveryOtherPlace();
        self::assertSame(['isNight' => false, 'placesLeft' => ['bridge']], $this->day());
        $this->send('POST', self::DAY_URI.'/end');
        self::assertResponseStatusCodeSame(409);

        // Une série suffit, et il en reste deux de payées tant que la nuit n'est pas tombée.
        self::assertSame(2, $this->play($this->start())['paidSeriesLeft']);
        self::assertSame(['isNight' => false, 'placesLeft' => []], $this->day());

        self::assertSame(['isNight' => true, 'placesLeft' => []], $this->send('POST', self::DAY_URI.'/end'));

        // On s'entraîne sans être payé, et une erreur ne fait pas revenir le jour.
        $series = $this->start();
        self::assertResponseStatusCodeSame(201);
        self::assertSame(0, $this->play($series, $series['exercises'][0]['id'])['series']['coinsEarned']);
        self::assertTrue($this->day()['isNight']);
        self::assertSame(0, $this->send('GET', '/api/me/creations')['clients']);

        $this->sleepUntilTomorrow();

        self::assertFalse($this->day()['isNight']);
        self::assertCount(8, $this->day()['placesLeft']);
        self::assertGreaterThan(0, $this->send('GET', '/api/me/creations')['clients']);
    }

    public function testTheExamIsTakenOnceADayEvenAtNight(): void
    {
        $this->visitEveryOtherPlace();
        $this->play($this->start());
        $this->send('POST', self::DAY_URI.'/end');

        $exam = array_column($this->send('GET', '/api/courses/fr-c1/quests'), null, 'place')['academy'];
        self::assertSame([1, 1, 180], [$exam['paidSeriesLeft'], $exam['paidSeriesPerDay'], $exam['nextRewardCoins']]);

        $this->seriesUri = '/api/quests/'.$exam['id'].'/series';
        $series = $this->start();
        foreach ($series['exercises'] as $exercise) {
            $response = $this->answer($series, $exercise['id'], $exercise['choices'][0] ?? 'Certes.');
        }
        self::assertSame(0, $response['paidSeriesLeft']);

        // Même de nuit, l'examen est payé : l'essai validé vaut un cinquième des sous.
        $essayId = array_column($series['exercises'], 'id', 'place')['academy'];
        $claimed = $this->send('POST', '/api/series/'.$series['id'].'/claims', ['exerciseId' => $essayId]);
        self::assertEqualsWithDelta(36, $claimed['series']['coinsEarned'] - $response['series']['coinsEarned'], 1);

        $this->start();
        self::assertResponseStatusCodeSame(409);
    }

    public function testReviewsArePaidHalf(): void
    {
        $this->markEveryExerciseAsSeen();
        $this->sleepUntilTomorrow();

        self::assertSame(10, $this->play($this->start())['series']['coinsEarned']);
    }

    public function testMissedExercisesGrowInTheFieldUntilTheyAreCorrected(): void
    {
        $bridgeUri = $this->seriesUri;
        $quests = $this->send('GET', '/api/courses/fr-c1/quests');
        $this->seriesUri = '/api/quests/'.array_column($quests, 'id', 'place')['field'].'/series';

        self::assertSame([], $this->start());
        self::assertResponseStatusCodeSame(404);

        $series = $this->send('POST', $bridgeUri)['series'];
        $missedId = $series['exercises'][0]['id'];
        $this->play($series, $missedId);

        $harvest = $this->start();
        self::assertSame([$missedId], array_column($harvest['exercises'], 'id'));
        self::assertSame('bridge', $harvest['exercises'][0]['place']);

        // Une seule bonne réponse vaut un sixième des 10 sous.
        self::assertSame(2, $this->play($harvest)['series']['coinsEarned']);

        $this->start();
        self::assertResponseStatusCodeSame(404);
    }

    public function testTheExamFollowsTheFourPartsOfTheDiploma(): void
    {
        $quests = $this->send('GET', '/api/courses/fr-c1/quests');
        $this->seriesUri = '/api/quests/'.array_column($quests, 'id', 'place')['academy'].'/series';

        $exercises = $this->start()['exercises'];

        self::assertSame(
            ['radio' => 6, 'library' => 6, 'gazette' => 3, 'mill' => 3, 'academy' => 1, 'stage' => 6],
            array_count_values(array_column($exercises, 'place')),
        );
        self::assertCount(1, array_unique(array_column(array_slice($exercises, 0, 6), 'document'), \SORT_REGULAR));
    }

    public function testAnEssayWaitsForThePlayersOwnVerdict(): void
    {
        $quests = $this->send('GET', '/api/courses/fr-c1/quests');
        $this->seriesUri = '/api/quests/'.array_column($quests, 'id', 'place')['academy'].'/series';
        $series = $this->start();
        $essay = array_column($series['exercises'], null, 'place')['academy'];
        self::assertSame(250, $essay['minWords']);

        $copy = str_repeat('Certes, il faut nuancer. ', 100);
        $response = $this->answer($series, $essay['id'], $copy);
        $answered = array_column($response['series']['exercises'], null, 'place')['academy'];

        self::assertSame($copy, $answered['answer']);
        self::assertFalse($answered['correct']);

        $response = $this->send('POST', '/api/series/'.$series['id'].'/claims', ['exerciseId' => $essay['id']]);
        self::assertTrue(array_column($response['series']['exercises'], null, 'place')['academy']['correct']);
    }

    public function testAWrittenAnswerIsCheckedThenClaimed(): void
    {
        $exercise = $this->turnIntoAnOpenQuestion($this->start()['exercises'][0]['id']);
        $series = $this->send('GET', $this->seriesUri)['series'];

        self::assertSame([], $series['exercises'][0]['choices']);
        self::assertSame(1, $series['exercises'][0]['ideasNeeded']);
        self::assertNull($series['exercises'][0]['ideas']);

        foreach ($series['exercises'] as $item) {
            $answer = $item['id'] === $exercise->getId() ? 'La ville jette moins.' : $this->solutions[$item['id']];
            $response = $this->answer($series, $item['id'], $answer);
        }

        $answered = $response['series']['exercises'][0];
        self::assertFalse($answered['correct']);
        self::assertSame([['label' => 'réduire les déchets', 'found' => false]], $answered['ideas']);
        self::assertSame(17, $response['series']['coinsEarned']);

        $claim = ['exerciseId' => $exercise->getId()];
        $response = $this->send('POST', '/api/series/'.$series['id'].'/claims', $claim);

        self::assertTrue($response['series']['exercises'][0]['correct']);
        self::assertSame(20, $response['series']['coinsEarned']);
        self::assertSame(20, $response['coins']);

        $this->send('POST', '/api/series/'.$series['id'].'/claims', $claim);
        self::assertResponseStatusCodeSame(409);
    }

    public function testAChoiceCannotBeClaimed(): void
    {
        $series = $this->start();
        $this->answer($series, $series['exercises'][0]['id'], $this->wrongAnswer($series['exercises'][0]));

        $this->send('POST', '/api/series/'.$series['id'].'/claims', ['exerciseId' => $series['exercises'][0]['id']]);

        self::assertResponseStatusCodeSame(409);
    }

    public function testImportingTwiceDoesNotDuplicate(): void
    {
        $container = static::getContainer();
        $repository = $container->get(EntityManagerInterface::class)->getRepository(Exercise::class);
        $countBefore = $repository->count();

        $container->get(ExerciseImporter::class)->import();

        self::assertSame($countBefore, $repository->count());
    }

    /**
     * @return Exercise[]
     */
    private function findExercises(): array
    {
        return static::getContainer()->get(EntityManagerInterface::class)
            ->getRepository(Exercise::class)
            ->findBy(['quest' => $this->questId]);
    }

    private function turnIntoAnOpenQuestion(int $id): Exercise
    {
        $em = static::getContainer()->get(EntityManagerInterface::class);
        $exercise = $em->find(Exercise::class, $id);
        $rubric = new Rubric(1, [['label' => 'réduire les déchets', 'clues' => ['dechet']]]);

        $exercise->rewrite(new ExerciseContent(
            $exercise->getTheme(), 'Pourquoi réparer ?', 'Pour réduire les déchets.', [], 'Le maire le dit.', 'https://exemple.fr', null, $rubric,
        ));
        $em->flush();

        return $exercise;
    }

    private function markEveryExerciseAsSeen(): void
    {
        $em = static::getContainer()->get(EntityManagerInterface::class);
        $exercises = $this->findExercises();

        $series = new Series($em->getRepository(User::class)->findOneBy([]), $exercises[0]->getQuest());
        foreach ($exercises as $exercise) {
            $series->add($exercise, true);
            $series->find($exercise->getId())->answer($exercise->getAnswer());
        }
        $series->finish(0);

        $em->persist($series);
        $em->flush();
    }

    private function sleepUntilTomorrow(): void
    {
        static::getContainer()->get(EntityManagerInterface::class)
            ->createQuery('UPDATE '.Series::class.' s SET s.finishedAt = :yesterday WHERE s.finishedAt IS NOT NULL')
            ->execute(['yesterday' => new \DateTimeImmutable('-1 day')]);
        static::getContainer()->get(EntityManagerInterface::class)
            ->createQuery('UPDATE '.User::class.' u SET u.nightFellAt = NULL')
            ->execute();
    }

    /** Toute la tournée, sauf le pont et le champ. */
    private function visitEveryOtherPlace(): void
    {
        $em = static::getContainer()->get(EntityManagerInterface::class);
        $user = $em->getRepository(User::class)->findOneBy([]);

        foreach ($em->getRepository(Quest::class)->findAll() as $quest) {
            if (Place::Bridge === $quest->getActivity()->getPlace() || !$quest->getActivity()->getPlace()->isPartOfRound()) {
                continue;
            }

            $series = new Series($user, $quest);
            $series->finish(0);
            $em->persist($series);
        }

        $em->flush();
    }

    private function day(): array
    {
        return $this->send('GET', self::DAY_URI);
    }

    private function createPlayer(string $email): string
    {
        $credentials = ['email' => $email, 'password' => 'motdepasse123'];
        $this->client->jsonRequest('POST', '/api/register', $credentials);

        $em = static::getContainer()->get(EntityManagerInterface::class);
        $em->getRepository(User::class)->findOneBy(['email' => $email])->confirmEmail();
        $em->flush();

        $this->client->jsonRequest('POST', '/api/login', $credentials);

        return $this->responseData()['token'];
    }

    private function start(): array
    {
        return $this->send('POST', $this->seriesUri)['series'] ?? [];
    }

    private function answer(array $series, int $exerciseId, string $answer): array
    {
        return $this->send('POST', '/api/series/'.$series['id'].'/answers', [
            'exerciseId' => $exerciseId,
            'answer' => $answer,
        ]);
    }

    private function play(array $series, ?int $missedId = null): array
    {
        $response = [];
        foreach ($series['exercises'] as $exercise) {
            $answer = $exercise['id'] === $missedId ? $this->wrongAnswer($exercise) : $this->solutions[$exercise['id']];
            $response = $this->answer($series, $exercise['id'], $answer);
        }

        return $response;
    }

    private function wrongAnswer(array $exercise): string
    {
        return array_find(
            $exercise['choices'],
            fn (string $choice) => $choice !== $this->solutions[$exercise['id']],
        );
    }

    private function send(string $method, string $uri, array $body = []): array
    {
        $this->client->jsonRequest($method, $uri, $body, ['HTTP_AUTHORIZATION' => 'Bearer '.$this->token]);

        return $this->responseData();
    }

    private function responseData(): array
    {
        return json_decode($this->client->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }
}
