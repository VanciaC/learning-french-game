<?php

namespace App\Tests\Controller;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class QuestControllerTest extends WebTestCase
{
    private KernelBrowser $client;

    protected function setUp(): void
    {
        $this->client = static::createClient();
    }

    public function testIndexRequiresToken(): void
    {
        $this->client->request('GET', '/api/courses/fr-c1/quests');

        self::assertResponseStatusCodeSame(401);
    }

    public function testIndexReturnsQuests(): void
    {
        $this->client->request('GET', '/api/courses/fr-c1/quests', server: [
            'HTTP_AUTHORIZATION' => 'Bearer '.$this->createToken(),
        ]);

        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('content-type', 'application/json');

        $quests = json_decode($this->client->getResponse()->getContent(), true);

        self::assertCount(5, $quests);
        self::assertArrayHasKey('title', $quests[0]);
        self::assertArrayHasKey('rewardCoins', $quests[0]);
        self::assertSame(20, $quests[0]['rewardCoins']);
        self::assertSame('bridge', $quests[0]['place']);
        self::assertArrayNotHasKey('activity', $quests[0]);
        self::assertFalse($quests[0]['completed']);
        self::assertTrue($quests[0]['hasExercises']);
        self::assertFalse($quests[1]['hasExercises']);
        self::assertSame('market', $quests[3]['place']);
        self::assertTrue($quests[3]['hasExercises']);
        self::assertSame('cafe', $quests[4]['place']);
        self::assertTrue($quests[4]['hasExercises']);
    }

    private function createToken(): string
    {
        $container = static::getContainer();
        $em = $container->get(EntityManagerInterface::class);

        $em->createQuery('DELETE FROM '.User::class.' u')->execute();

        $user = new User();
        $user->setEmail('joueuse@example.com');
        $user->setPassword('inutile-ici');

        $em->persist($user);
        $em->flush();

        return $container->get(JWTTokenManagerInterface::class)->create($user);
    }

    public function testIndexReturns404ForUnknownCourse(): void
    {
        $this->client->request('GET', '/api/courses/inconnu/quests', server: [
            'HTTP_AUTHORIZATION' => 'Bearer '.$this->createToken(),
        ]);

        self::assertResponseStatusCodeSame(404);
    }
}
