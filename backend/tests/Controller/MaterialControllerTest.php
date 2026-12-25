<?php

namespace App\Tests\Controller;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class MaterialControllerTest extends WebTestCase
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
        $user->earnCoins(3000);

        $em->persist($user);
        $em->flush();

        $this->token = $container->get(JWTTokenManagerInterface::class)->create($user);
    }

    public function testIndexStartsWithRoomForOneGarment(): void
    {
        $shop = $this->shop();

        self::assertSame(['fabric' => 2, 'thread' => 4, 'button' => 5], $shop['capacities']);
        self::assertCount(6, $shop['materials']);
        self::assertSame([], $this->material('thread')['stock']);
    }

    public function testBuyAddsToStock(): void
    {
        $this->buyMaterial('thread', 'sage', 1);
        $this->buyMaterial('thread', 'sage', 2);

        self::assertResponseStatusCodeSame(201);
        self::assertSame(['coins' => 2985, 'quantity' => 3], $this->responseData());
        self::assertSame(['sage' => 3], $this->material('thread')['stock']);
    }

    public function testBuyIsRefusedWhenStorageIsFull(): void
    {
        $this->buyMaterial('thread', 'sage', 4);
        $this->buyMaterial('thread', 'cherry', 1);

        self::assertResponseStatusCodeSame(409);
        self::assertSame(['sage' => 4], $this->material('thread')['stock']);
    }

    public function testStorageItemsMakeMoreRoom(): void
    {
        $this->buyItem('basket');
        $this->buyItem('shelf');
        $this->buyItem('jar');

        self::assertSame(['fabric' => 30, 'thread' => 60, 'button' => 50], $this->shop()['capacities']);
    }

    public function testShelfUnlocksSilk(): void
    {
        self::assertSame('Étagère à tissus', $this->material('silk')['lockedBy']);
        $this->buyMaterial('silk', 'plum', 1);
        self::assertResponseStatusCodeSame(409);

        $this->buyItem('shelf');
        $this->buyMaterial('silk', 'plum', 1);
        self::assertResponseStatusCodeSame(201);
    }

    public function testWheelHalvesMerinoPrice(): void
    {
        $this->buyItem('wheel');

        self::assertSame(27, $this->material('merino')['price']);
    }

    public function testBuyRefusesUnknownColor(): void
    {
        $this->buyMaterial('thread', 'fluo', 1);

        self::assertResponseStatusCodeSame(422);
    }

    public function testShelfCanBeFilledInOnePurchase(): void
    {
        $this->buyItem('shelf');
        $this->buyMaterial('cotton', 'sage', 30);

        self::assertResponseStatusCodeSame(201);
    }

    public function testSellingGivesHalfThePriceBack(): void
    {
        $this->buyMaterial('cotton', 'sage', 2);
        self::assertSame(10, $this->material('cotton')['resalePrice']);

        $this->removeMaterial('sell', 'cotton', 'sage', 1);

        self::assertResponseIsSuccessful();
        self::assertSame(['coins' => 2970, 'quantity' => 1], $this->responseData());
        self::assertSame(['sage' => 1], $this->material('cotton')['stock']);
    }

    public function testMerinoBoughtAtHalfPriceIsNotSoldForMore(): void
    {
        $this->buyItem('wheel');

        self::assertSame(13, $this->material('merino')['resalePrice']);
    }

    public function testMaterialsCostTwentyPercentMoreAtNight(): void
    {
        $this->buyItem('wheel');
        $this->letNightFall();
        $coins = $this->coins();

        self::assertSame(24, $this->material('cotton')['price']);
        // 27 sous avec le rouet, puis 32,4 la nuit : Lucette arrondit au sou le plus proche.
        self::assertSame(32, $this->material('merino')['price']);

        $this->buyMaterial('cotton', 'sage', 2);

        self::assertResponseStatusCodeSame(201);
        self::assertSame($coins - 48, $this->coins());
    }

    public function testNightDoesNotRaiseTheResalePrice(): void
    {
        $this->letNightFall();

        self::assertSame(10, $this->material('cotton')['resalePrice']);
    }

    public function testDiscardingGivesNothingBack(): void
    {
        $this->buyMaterial('cotton', 'sage', 2);

        $this->removeMaterial('discard', 'cotton', 'sage', 2);

        self::assertResponseIsSuccessful();
        self::assertSame(['coins' => 2960, 'quantity' => 0], $this->responseData());
        self::assertSame([], $this->material('cotton')['stock']);
    }

    public function testSellingMoreThanTheStockIsRefused(): void
    {
        $this->buyMaterial('cotton', 'sage', 1);

        $this->removeMaterial('sell', 'cotton', 'sage', 2);
        self::assertResponseStatusCodeSame(409);

        $this->removeMaterial('sell', 'cotton', 'pink', 1);
        self::assertResponseStatusCodeSame(409);
        self::assertSame(['sage' => 1], $this->material('cotton')['stock']);
    }

    public function testSellingANegativeQuantityIsRefused(): void
    {
        $this->removeMaterial('sell', 'cotton', 'sage', -1);

        self::assertResponseStatusCodeSame(422);
    }

    private function letNightFall(): void
    {
        $em = static::getContainer()->get(EntityManagerInterface::class);
        $em->getRepository(User::class)->findOneBy([])->letNightFall();
        $em->flush();
    }

    private function coins(): int
    {
        $this->send('GET', '/api/me');

        return $this->responseData()['coins'];
    }

    private function removeMaterial(string $action, string $code, string $color, int $quantity): void
    {
        $this->send('POST', '/api/materials/'.$this->material($code)['id'].'/'.$action, [
            'color' => $color,
            'quantity' => $quantity,
        ]);
    }

    private function shop(): array
    {
        $this->send('GET', '/api/materials');

        return $this->responseData();
    }

    private function material(string $code): array
    {
        return array_column($this->shop()['materials'], null, 'code')[$code];
    }

    private function buyMaterial(string $code, string $color, int $quantity): void
    {
        $this->send('POST', '/api/materials/'.$this->material($code)['id'].'/buy', [
            'color' => $color,
            'quantity' => $quantity,
        ]);
    }

    private function buyItem(string $code): void
    {
        $this->send('GET', '/api/items');
        $item = array_column($this->responseData(), null, 'code')[$code];

        $this->send('POST', '/api/items/'.$item['id'].'/buy');
        self::assertResponseStatusCodeSame(201);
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
