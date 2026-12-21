<?php

namespace App\Tests\Controller;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class HelloControllerTest extends WebTestCase
{
    public function testIndex(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/hello');

        self::assertResponseIsSuccessful();
        self::assertJsonStringEqualsJsonString(
            '{"message": "Bonjour Nina"}',
            $client->getResponse()->getContent()
        );
    }
}
