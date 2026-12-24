<?php

namespace App\Tests\Controller;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class WorkshopControllerTest extends WebTestCase
{
    private KernelBrowser $client;
    private string $token;

    protected function setUp(): void
    {
        $this->client = static::createClient();
        $container = static::getContainer();
        $em = $container->get(EntityManagerInterface::class);

        $em->createQuery('DELETE FROM '.User::class.' u')->execute();

        $user = new User();
        $user->setEmail('joueuse@example.com');
        $user->setPassword('inutile-ici');
        $user->earnCoins(500);

        $em->persist($user);
        $em->flush();

        $this->token = $container->get(JWTTokenManagerInterface::class)->create($user);
    }

    public function testWorkshopStartsWithCreamWallpaper(): void
    {
        $this->send('GET', '/api/me/workshop');

        self::assertSame(['wallpaper' => 'cream'], $this->responseData());
    }

    public function testWallpaperIsRemembered(): void
    {
        $this->send('PATCH', '/api/me/workshop', ['wallpaper' => 'sage']);
        self::assertResponseIsSuccessful();

        $this->send('GET', '/api/me/workshop');
        self::assertSame(['wallpaper' => 'sage'], $this->responseData());
    }

    public function testWallpaperMustBeBoughtFirst(): void
    {
        $this->send('PATCH', '/api/me/workshop', ['wallpaper' => 'night']);
        self::assertResponseStatusCodeSame(409);

        $this->send('POST', '/api/items/'.$this->item('night')['id'].'/buy');
        self::assertResponseIsSuccessful();

        $this->send('PATCH', '/api/me/workshop', ['wallpaper' => 'night']);
        self::assertSame(['wallpaper' => 'night'], $this->responseData());
    }

    public function testUnknownWallpaperIsRefused(): void
    {
        $this->send('PATCH', '/api/me/workshop', ['wallpaper' => 'fluo']);

        self::assertResponseStatusCodeSame(422);
    }

    public function testDecorHasItsOwnCategory(): void
    {
        $this->send('GET', '/api/items?category=decor');

        self::assertSame(
            ['flowers', 'books', 'plant', 'radio', 'garland', 'painting', 'curtains', 'tea', 'rug', 'armchair', 'cat'],
            array_column($this->responseData(), 'code'),
        );
    }

    public function testBoughtItemIsPlacedThenStored(): void
    {
        $plant = $this->item('plant');
        self::assertFalse($plant['placed']);

        $this->send('POST', '/api/items/'.$plant['id'].'/buy');
        self::assertTrue($this->item('plant')['placed']);

        $this->send('PATCH', '/api/me/items/'.$plant['id'], ['placed' => false]);
        self::assertResponseIsSuccessful();

        $plant = $this->item('plant');
        self::assertTrue($plant['owned']);
        self::assertFalse($plant['placed']);
    }

    public function testItemNotOwnedCannotBeMoved(): void
    {
        $this->send('PATCH', '/api/me/items/'.$this->item('cat')['id'], ['placed' => true]);

        self::assertResponseStatusCodeSame(404);
    }

    private function item(string $code): array
    {
        $this->send('GET', '/api/items');

        return array_column($this->responseData(), null, 'code')[$code];
    }

    private function send(string $method, string $uri, array $body = []): void
    {
        $this->client->jsonRequest($method, $uri, $body, [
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
