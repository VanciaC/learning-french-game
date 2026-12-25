<?php

namespace App\Tests\Controller;

use App\Entity\Enrollment;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class QuestCompletionControllerTest extends WebTestCase
{
    private KernelBrowser $client;
    private string $token;

    protected function setUp(): void
    {
        $this->client = static::createClient();

        static::getContainer()->get(EntityManagerInterface::class)
            ->createQuery('DELETE FROM '.User::class.' u')
            ->execute();

        $credentials = ['email' => 'joueuse@example.com', 'password' => 'motdepasse123'];
        $this->client->jsonRequest('POST', '/api/register', $credentials);
        $this->client->jsonRequest('POST', '/api/login', $credentials);
        $this->token = $this->responseData()['token'];
    }

    public function testCompletePaysTheReward(): void
    {
        $quest = $this->questAt('gazette');

        $this->send('POST', '/api/quests/'.$quest['id'].'/complete');

        self::assertResponseStatusCodeSame(201);
        self::assertSame(['coinsEarned' => 150, 'coins' => 150], $this->responseData());
        self::assertTrue($this->questAt('gazette')['completed']);
    }

    public function testCompleteTwicePaysOnlyOnce(): void
    {
        $uri = '/api/quests/'.$this->questAt('gazette')['id'].'/complete';

        $this->send('POST', $uri);
        $this->send('POST', $uri);

        self::assertResponseStatusCodeSame(409);

        $this->send('GET', '/api/me');
        self::assertSame(150, $this->responseData()['coins']);
    }

    public function testQuestWithExercisesCannotBeCompletedByHand(): void
    {
        $this->send('POST', '/api/quests/'.$this->questAt('bridge')['id'].'/complete');

        self::assertResponseStatusCodeSame(409);
    }

    public function testCompleteRequiresToken(): void
    {
        $this->client->request('POST', '/api/quests/1/complete');

        self::assertResponseStatusCodeSame(401);
    }

    public function testCompleteRequiresEnrollment(): void
    {
        $quest = $this->questAt('gazette');

        static::getContainer()->get(EntityManagerInterface::class)
            ->createQuery('DELETE FROM '.Enrollment::class.' e')
            ->execute();

        $this->send('POST', '/api/quests/'.$quest['id'].'/complete');

        self::assertResponseStatusCodeSame(403);
    }

    private function questAt(string $place): array
    {
        $this->send('GET', '/api/courses/fr-c1/quests');

        return array_find($this->responseData(), fn (array $quest) => $place === $quest['place']);
    }

    private function send(string $method, string $uri): void
    {
        $this->client->request($method, $uri, server: [
            'HTTP_AUTHORIZATION' => 'Bearer '.$this->token,
        ]);
    }

    private function responseData(): array
    {
        return json_decode(
            $this->client->getResponse()->getContent(),
            true,
            flags: JSON_THROW_ON_ERROR,
        );
    }
}
