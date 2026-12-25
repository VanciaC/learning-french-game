<?php

namespace App\Tests\Controller;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class ShopControllerTest extends WebTestCase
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

    public function testIndexReturnsItemsFromCheapest(): void
    {
        $this->send('GET', '/api/items?category=tool');
        $items = $this->responseData();

        self::assertCount(12, $items);
        self::assertSame('basket', $items[0]['code']);
        self::assertFalse($items[0]['owned']);
    }

    public function testBuySpendsCoins(): void
    {
        $this->buy($this->item('gauge'));

        self::assertResponseStatusCodeSame(201);
        self::assertSame(['coins' => 230], $this->responseData());
        self::assertTrue($this->item('gauge')['owned']);
    }

    public function testToolsWaitForTheMorning(): void
    {
        $gauge = $this->item('gauge');
        $this->letNightFall();

        $this->buy($gauge);

        self::assertResponseStatusCodeSame(409);
        self::assertSame(500, $this->coins());
        self::assertFalse($this->item('gauge')['owned']);
    }

    public function testBuyTwicePaysOnlyOnce(): void
    {
        // Le deuxième achat doit échouer parce qu'elle a déjà l'objet, pas par manque de sous.
        $this->giveCoins(500);
        $gauge = $this->item('gauge');

        $this->buy($gauge);
        $this->buy($gauge);

        self::assertResponseStatusCodeSame(409);
        self::assertSame(730, $this->coins());
    }

    public function testBuyWithoutEnoughCoinsChangesNothing(): void
    {
        $this->buy($this->item('machine'));

        self::assertResponseStatusCodeSame(409);
        self::assertSame(500, $this->coins());
        self::assertFalse($this->item('machine')['owned']);
    }

    public function testBuyRequiresToken(): void
    {
        $this->client->request('POST', '/api/items/1/buy');

        self::assertResponseStatusCodeSame(401);
    }

    private function giveCoins(int $amount): void
    {
        $em = static::getContainer()->get(EntityManagerInterface::class);
        $em->getRepository(User::class)->findOneBy([])->earnCoins($amount);
        $em->flush();
    }

    private function letNightFall(): void
    {
        $em = static::getContainer()->get(EntityManagerInterface::class);
        $em->getRepository(User::class)->findOneBy([])->letNightFall();
        $em->flush();
    }

    private function items(): array
    {
        $this->send('GET', '/api/items');

        return $this->responseData();
    }

    private function item(string $code): array
    {
        return array_column($this->items(), null, 'code')[$code];
    }

    private function buy(array $item): void
    {
        $this->send('POST', '/api/items/'.$item['id'].'/buy');
    }

    private function coins(): int
    {
        $this->send('GET', '/api/me');

        return $this->responseData()['coins'];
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
