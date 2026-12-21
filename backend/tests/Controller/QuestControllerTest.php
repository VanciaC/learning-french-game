<?php

namespace App\Tests\Controller;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class QuestControllerTest extends WebTestCase
{
    public function testIndexReturnsQuests(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/quests');

        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('content-type', 'application/json');

        $quests = json_decode($client->getResponse()->getContent(), true);

        self::assertCount(3, $quests);
        self::assertArrayHasKey('title', $quests[0]);
        self::assertArrayHasKey('rewardYarn', $quests[0]);
    }
}