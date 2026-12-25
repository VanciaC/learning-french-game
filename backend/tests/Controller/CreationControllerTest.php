<?php

namespace App\Tests\Controller;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class CreationControllerTest extends WebTestCase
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

    public function testCreationsOfAnotherAccountAreHidden(): void
    {
        $this->buyMaterial('cotton', 'sage', 1);
        $this->buyMaterial('thread', 'cream', 2);
        $this->start('scarf', 'cotton', 'sage', 'cream');
        self::assertResponseStatusCodeSame(201);

        $this->switchToAnotherAccount();
        $this->send('GET', '/api/me/creations');

        self::assertResponseIsSuccessful();
        self::assertSame([], $this->responseData()['creations']);
    }

    public function testAbandonLosesTheMaterials(): void
    {
        $this->buyMaterial('cotton', 'sage', 1);
        $this->buyMaterial('thread', 'cream', 2);
        $this->start('scarf', 'cotton', 'sage', 'cream');
        $id = $this->responseData()['id'];
        $this->send('POST', "/api/me/creations/$id/steps", ['step' => 'knitting', 'score' => 20]);

        $this->send('DELETE', "/api/me/creations/$id");
        self::assertResponseStatusCodeSame(204);

        // L'établi est libre, mais il faut racheter de quoi recommencer.
        $this->start('scarf', 'cotton', 'sage', 'cream');
        self::assertResponseStatusCodeSame(409);
        self::assertSame('Il te manque du tissu, du fil ou des boutons', $this->responseData()['error']);
    }

    public function testAFinishedGarmentCannotBeAbandoned(): void
    {
        $this->buyMaterial('cotton', 'sage', 1);
        $this->buyMaterial('thread', 'cream', 2);
        $this->start('scarf', 'cotton', 'sage', 'cream');
        $id = $this->responseData()['id'];
        $this->send('POST', "/api/me/creations/$id/steps", ['step' => 'knitting', 'score' => 80]);
        $this->send('POST', "/api/me/creations/$id/steps", ['step' => 'ironing', 'score' => 80]);

        $this->send('DELETE', "/api/me/creations/$id");

        self::assertResponseStatusCodeSame(409);
    }

    public function testAGarmentOfAnotherAccountCannotBeAbandoned(): void
    {
        $this->buyMaterial('cotton', 'sage', 1);
        $this->buyMaterial('thread', 'cream', 2);
        $this->start('scarf', 'cotton', 'sage', 'cream');
        $id = $this->responseData()['id'];

        $this->switchToAnotherAccount();
        $this->send('DELETE', "/api/me/creations/$id");

        self::assertResponseStatusCodeSame(404);
    }

    public function testPatternsShowWhatTheyNeed(): void
    {
        $patterns = $this->patterns();

        self::assertCount(12, $patterns);
        self::assertSame(1, $patterns['scrunchie']['spools']);
        self::assertSame(0, $patterns['scrunchie']['buttons']);
        self::assertSame(5, $patterns['shirt']['buttons']);
        self::assertSame(['cutting', 'stitching'], $patterns['scrunchie']['steps']);
        self::assertNull($patterns['scrunchie']['lockedBy']);
        self::assertSame('Métier à tisser', $patterns['blanket']['lockedBy']);
    }

    public function testStartTakesMaterialsOutOfStock(): void
    {
        $this->buyMaterial('cotton', 'sage', 1);
        $this->buyMaterial('thread', 'cream', 3);

        $this->start('scarf', 'cotton', 'sage', 'cream');

        self::assertResponseStatusCodeSame(201);
        self::assertSame([], $this->stock('cotton'));
        self::assertSame(['cream' => 1], $this->stock('thread'));

        $this->send('GET', '/api/me/creations');
        $creations = $this->responseData()['creations'];
        self::assertCount(1, $creations);
        self::assertSame('scarf', $creations[0]['pattern']);
        self::assertSame('sage', $creations[0]['color']);
        self::assertNull($creations[0]['accentColor']);
    }

    public function testTwoColorsTakeTwoFabrics(): void
    {
        $this->buyMaterial('cotton', 'sage', 1);
        $this->buyMaterial('cotton', 'pink', 1);
        $this->buyMaterial('thread', 'cream', 2);

        $this->start('tote', 'cotton', 'sage', 'cream', 'pink');

        self::assertResponseStatusCodeSame(201);
        self::assertSame([], $this->stock('cotton'));
    }

    public function testNothingIsTakenWhenThreadIsMissing(): void
    {
        $this->buyMaterial('cotton', 'sage', 1);
        $this->buyMaterial('thread', 'cream', 1);

        $this->start('scarf', 'cotton', 'sage', 'cream');

        self::assertResponseStatusCodeSame(409);
        self::assertSame(['sage' => 1], $this->stock('cotton'));
        self::assertSame(['cream' => 1], $this->stock('thread'));
    }

    public function testSilkTakesOneMoreSpool(): void
    {
        $this->buyItem('shelf');
        $this->buyMaterial('silk', 'plum', 1);
        $this->buyMaterial('thread', 'cream', 3);

        $this->start('scrunchie', 'silk', 'plum', 'cream');

        self::assertResponseStatusCodeSame(201);
        self::assertSame(['cream' => 1], $this->stock('thread'));
    }

    public function testLockedPatternIsRefused(): void
    {
        $this->buyMaterial('cotton', 'sage', 1);
        $this->buyMaterial('thread', 'cream', 3);

        $this->start('blanket', 'cotton', 'sage', 'cream');

        self::assertResponseStatusCodeSame(409);
        self::assertSame(['sage' => 1], $this->stock('cotton'));
    }

    public function testSameColorTwiceIsRefused(): void
    {
        $this->start('tote', 'cotton', 'sage', 'cream', 'sage');

        self::assertResponseStatusCodeSame(422);
    }

    public function testThreadIsNotAFabric(): void
    {
        $this->start('tote', 'thread', 'sage', 'cream');

        self::assertResponseStatusCodeSame(404);
    }

    public function testButtonsAreTakenOutOfStock(): void
    {
        $this->buyMaterial('cotton', 'sage', 1);
        $this->buyMaterial('thread', 'cream', 2);
        $this->buyMaterial('button', 'cherry', 5);

        $this->start('cardigan', 'cotton', 'sage', 'cream', buttonColor: 'cherry');

        self::assertResponseStatusCodeSame(201);
        self::assertSame('cherry', $this->responseData()['buttonColor']);
        self::assertSame(['cherry' => 1], $this->stock('button'));
    }

    public function testNothingIsTakenWhenButtonsAreMissing(): void
    {
        $this->buyMaterial('cotton', 'sage', 1);
        $this->buyMaterial('thread', 'cream', 2);
        $this->buyMaterial('button', 'cherry', 5);

        $this->start('cardigan', 'cotton', 'sage', 'cream', buttonColor: 'pink');

        self::assertResponseStatusCodeSame(409);
        self::assertSame(['sage' => 1], $this->stock('cotton'));
        self::assertSame(['cherry' => 5], $this->stock('button'));
    }

    public function testCardiganNeedsAButtonColor(): void
    {
        $this->start('cardigan', 'cotton', 'sage', 'cream');

        self::assertResponseStatusCodeSame(422);
    }

    public function testScarfIgnoresButtons(): void
    {
        $this->buyMaterial('cotton', 'sage', 1);
        $this->buyMaterial('thread', 'cream', 2);
        $this->buyMaterial('button', 'cherry', 5);

        $this->start('scarf', 'cotton', 'sage', 'cream', buttonColor: 'cherry');

        self::assertResponseStatusCodeSame(201);
        self::assertNull($this->responseData()['buttonColor']);
        self::assertSame(['cherry' => 5], $this->stock('button'));
    }

    public function testCompletingAStepMovesToTheNextOne(): void
    {
        $this->buyMaterial('cotton', 'sage', 1);
        $this->buyMaterial('thread', 'cream', 1);
        $this->start('scrunchie', 'cotton', 'sage', 'cream');
        $uri = '/api/me/creations/'.$this->responseData()['id'].'/steps';

        $this->send('POST', $uri, ['step' => 'cutting', 'score' => 80]);
        self::assertResponseIsSuccessful();
        self::assertSame('stitching', $this->responseData()['currentStep']);
        self::assertSame([80], $this->responseData()['scores']);

        $this->send('POST', $uri, ['step' => 'cutting', 'score' => 100]);
        self::assertResponseStatusCodeSame(409);

        $this->send('POST', $uri, ['step' => 'stitching', 'score' => 101]);
        self::assertResponseStatusCodeSame(422);
    }

    public function testStepOfAnotherAccountIsNotFound(): void
    {
        $this->buyMaterial('cotton', 'sage', 1);
        $this->buyMaterial('thread', 'cream', 1);
        $this->start('scrunchie', 'cotton', 'sage', 'cream');
        $uri = '/api/me/creations/'.$this->responseData()['id'].'/steps';

        $this->switchToAnotherAccount();
        $this->send('POST', $uri, ['step' => 'cutting', 'score' => 80]);

        self::assertResponseStatusCodeSame(404);
    }

    public function testSecondGarmentWaitsForTheFirstOne(): void
    {
        $id = $this->startScrunchie();
        self::assertResponseStatusCodeSame(201);

        $this->startScrunchie();
        self::assertResponseStatusCodeSame(409);
        self::assertSame(['sage' => 1], $this->stock('cotton'));
        self::assertSame(['cream' => 1], $this->stock('thread'));

        $this->send('POST', "/api/me/creations/$id/steps", ['step' => 'cutting', 'score' => 80]);
        $this->send('POST', "/api/me/creations/$id/steps", ['step' => 'stitching', 'score' => 80]);
        $this->start('scrunchie', 'cotton', 'sage', 'cream');
        self::assertResponseStatusCodeSame(201);
    }

    public function testShelfAloneIsNotEnoughForMoreGarments(): void
    {
        $this->buyItem('shelf');

        $this->send('GET', '/api/me/creations');

        self::assertSame(1, $this->responseData()['capacity']);
    }

    public function testBothStoragesMakeRoomForFiveGarments(): void
    {
        $this->buyItem('shelf');
        $this->buyItem('basket');

        for ($garment = 0; $garment < 5; ++$garment) {
            $this->startScrunchie();
            self::assertResponseStatusCodeSame(201);
        }

        $this->startScrunchie();
        self::assertResponseStatusCodeSame(409);
    }

    public function testSupplyBuysOnlyWhatIsMissing(): void
    {
        $this->buyMaterial('thread', 'cream', 1);

        $this->order('supply', 'cardigan', 'cotton', 'sage', 'cream', buttonColor: 'cherry');

        self::assertResponseStatusCodeSame(201);
        self::assertSame(['coins' => 2962], $this->responseData());
        self::assertSame(['sage' => 1], $this->stock('cotton'));
        self::assertSame(['cream' => 2], $this->stock('thread'));
        self::assertSame(['cherry' => 4], $this->stock('button'));

        $this->start('cardigan', 'cotton', 'sage', 'cream', buttonColor: 'cherry');
        self::assertResponseStatusCodeSame(201);
    }

    public function testSupplyBuysNothingWhenOneMaterialDoesNotFit(): void
    {
        $this->buyMaterial('thread', 'pink', 4);

        $this->order('supply', 'scarf', 'cotton', 'sage', 'cream');

        self::assertResponseStatusCodeSame(409);
        self::assertSame([], $this->stock('cotton'));
        self::assertSame(['pink' => 4], $this->stock('thread'));
    }

    private function startScrunchie(): ?int
    {
        $this->buyMaterial('cotton', 'sage', 1);
        $this->buyMaterial('thread', 'cream', 1);
        $this->start('scrunchie', 'cotton', 'sage', 'cream');

        return $this->responseData()['id'] ?? null;
    }

    private function switchToAnotherAccount(): void
    {
        $container = static::getContainer();
        $other = new User();
        $other->setEmail('autre@example.com');
        $other->setPassword('inutile-ici');

        $em = $container->get(EntityManagerInterface::class);
        $em->persist($other);
        $em->flush();

        $this->token = $container->get(JWTTokenManagerInterface::class)->create($other);
    }

    private function start(
        string $pattern,
        string $fabric,
        string $color,
        string $threadColor,
        ?string $accentColor = null,
        ?string $buttonColor = null,
    ): void {
        $this->order('start', $pattern, $fabric, $color, $threadColor, $accentColor, $buttonColor);
    }

    private function order(
        string $action,
        string $pattern,
        string $fabric,
        string $color,
        string $threadColor,
        ?string $accentColor = null,
        ?string $buttonColor = null,
    ): void {
        $this->send('POST', '/api/patterns/'.$this->patterns()[$pattern]['id'].'/'.$action, [
            'fabricId' => $this->materials()[$fabric]['id'],
            'color' => $color,
            'threadColor' => $threadColor,
            'accentColor' => $accentColor,
            'buttonColor' => $buttonColor,
        ]);
    }

    private function patterns(): array
    {
        $this->send('GET', '/api/patterns');

        return array_column($this->responseData(), null, 'code');
    }

    private function materials(): array
    {
        $this->send('GET', '/api/materials');

        return array_column($this->responseData()['materials'], null, 'code');
    }

    private function stock(string $material): array
    {
        return $this->materials()[$material]['stock'];
    }

    private function buyMaterial(string $code, string $color, int $quantity): void
    {
        $this->send('POST', '/api/materials/'.$this->materials()[$code]['id'].'/buy', [
            'color' => $color,
            'quantity' => $quantity,
        ]);
        self::assertResponseStatusCodeSame(201);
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
