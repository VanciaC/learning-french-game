<?php

namespace App\Tests\Controller;

use App\Entity\Exercise;
use App\Entity\Series;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class ProgressControllerTest extends WebTestCase
{
    private KernelBrowser $client;
    private EntityManagerInterface $em;

    protected function setUp(): void
    {
        $this->client = static::createClient();
        // Le test et l'API partagent ainsi le même EntityManager d'une requête à l'autre.
        $this->client->disableReboot();
        $this->em = static::getContainer()->get(EntityManagerInterface::class);
        $this->em->createQuery('DELETE FROM '.User::class.' u')->execute();
    }

    public function testNewPlayerSeesEveryThemeLeftToDiscover(): void
    {
        $themes = $this->fetchProgress($this->createUser('joueuse@example.com'));

        self::assertCount(67, $themes);
        self::assertSame(['new'], array_values(array_unique(array_column($themes, 'state'))));
        self::assertNotContains('academy', array_column($themes, 'place'));
        self::assertNotContains('field', array_column($themes, 'place'));
    }

    public function testAnswersDecideWhatIsKnown(): void
    {
        $user = $this->createUser('joueuse@example.com');
        $this->answer($user, 'cause', [true, true, true, true, false]);
        $this->answer($user, 'goal', [true, false, false]);
        $this->answer($user, 'time', [true]);

        $themes = $this->fetchProgress($user);

        self::assertSame(['state' => 'known', 'rate' => 80, 'answersLeft' => 0], $this->find($themes, 'bridge', 'cause'));
        self::assertSame(['state' => 'weak', 'rate' => 33, 'answersLeft' => 0], $this->find($themes, 'bridge', 'goal'));
        self::assertSame(['state' => 'new', 'rate' => 100, 'answersLeft' => 2], $this->find($themes, 'bridge', 'time'));
    }

    public function testSameThemeInTwoPlacesIsCountedApart(): void
    {
        $user = $this->createUser('joueuse@example.com');
        $this->answer($user, 'concession', [true, true, true]);

        $themes = $this->fetchProgress($user);

        self::assertSame('known', $this->find($themes, 'bridge', 'concession')['state']);
        self::assertSame('new', $this->find($themes, 'mill', 'concession')['state']);
    }

    public function testAnswersOfAnotherAccountDoNotCount(): void
    {
        $this->answer($this->createUser('autre@example.com'), 'cause', [true, true, true]);

        $themes = $this->fetchProgress($this->createUser('joueuse@example.com'));

        self::assertSame('new', $this->find($themes, 'bridge', 'cause')['state']);
    }

    public function testTheBookIsPrivate(): void
    {
        $this->client->jsonRequest('GET', '/api/courses/fr-c1/progress');

        self::assertResponseStatusCodeSame(401);
    }

    private function createUser(string $email): User
    {
        $user = new User();
        $user->setEmail($email);
        $user->setPassword('inutile-ici');

        $this->em->persist($user);
        $this->em->flush();

        return $user;
    }

    /**
     * Répond à des questions du pont.
     *
     * @param list<bool> $results
     */
    private function answer(User $user, string $theme, array $results): void
    {
        $exercises = $this->em->createQuery(
            'SELECT e FROM '.Exercise::class.' e JOIN e.quest q JOIN q.activity a WHERE a.place = :place AND e.theme = :theme',
        )->setParameters(['place' => 'bridge', 'theme' => $theme])->setMaxResults(count($results))->getResult();

        $series = new Series($user, $exercises[0]->getQuest());
        foreach ($exercises as $index => $exercise) {
            $series->add($exercise, true);
            $mistake = array_find($exercise->getChoices(), fn (string $choice) => $choice !== $exercise->getAnswer());
            $series->find($exercise->getId())->answer($results[$index] ? $exercise->getAnswer() : $mistake);
        }

        $this->em->persist($series);
        $this->em->flush();
    }

    /**
     * @param list<array{place: string, theme: string, state: string, rate: int, answersLeft: int}> $themes
     *
     * @return array{state: string, rate: int, answersLeft: int}
     */
    private function find(array $themes, string $place, string $theme): array
    {
        $found = array_find($themes, fn (array $row) => $row['place'] === $place && $row['theme'] === $theme);
        self::assertNotNull($found);

        return array_diff_key($found, ['place' => true, 'theme' => true]);
    }

    /**
     * @return list<array{place: string, theme: string, state: string, rate: int, answersLeft: int}>
     */
    private function fetchProgress(User $user): array
    {
        $token = static::getContainer()->get(JWTTokenManagerInterface::class)->create($user);
        $this->client->jsonRequest('GET', '/api/courses/fr-c1/progress', [], ['HTTP_AUTHORIZATION' => 'Bearer '.$token]);
        self::assertResponseIsSuccessful();

        return json_decode($this->client->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }
}
