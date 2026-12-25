<?php

namespace App\Tests\Controller;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class HeroControllerTest extends WebTestCase
{
    private const array LOOK = [
        'haircut' => 'bun', 'hairColor' => 'red', 'skin' => 'golden', 'outfit' => 'plum', 'scarf' => 'mint', 'glasses' => true,
    ];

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

        $em->persist($user);
        $em->flush();

        $this->token = $container->get(JWTTokenManagerInterface::class)->create($user);
    }

    public function testNewAccountHasNoHeroYet(): void
    {
        $this->send('GET', '/api/me');

        self::assertNull($this->responseData()['hero']);
    }

    public function testHeroIsRemembered(): void
    {
        $hero = ['name' => 'Camille', 'gender' => 'woman', 'look' => self::LOOK];

        $this->send('POST', '/api/me/hero', $hero);
        self::assertResponseStatusCodeSame(201);

        $this->send('GET', '/api/me');
        self::assertSame($hero, $this->responseData()['hero']);
    }

    public function testHeroIsCreatedOnlyOnce(): void
    {
        $this->createHero();
        $this->send('POST', '/api/me/hero', ['name' => 'Camille', 'gender' => 'man', 'look' => ['haircut' => 'short'] + self::LOOK]);

        self::assertResponseStatusCodeSame(409);
    }

    public function testLookChangesButGenderStays(): void
    {
        $this->createHero();
        $look = ['haircut' => 'braids', 'scarf' => null, 'glasses' => false] + self::LOOK;

        $this->send('PATCH', '/api/me/hero', ['name' => ' Lou ', 'gender' => 'man', 'look' => $look]);
        self::assertResponseIsSuccessful();

        $this->send('GET', '/api/me');
        $hero = $this->responseData()['hero'];
        self::assertSame(['Lou', 'woman'], [$hero['name'], $hero['gender']]);
        self::assertEquals($look, $hero['look']);
    }

    public function testHaircutMustSuitTheHero(): void
    {
        $this->createHero();
        $this->send('PATCH', '/api/me/hero', ['name' => 'Camille', 'look' => ['haircut' => 'spiky'] + self::LOOK]);

        self::assertResponseStatusCodeSame(422);
    }

    public function testLookCannotChangeBeforeTheWelcome(): void
    {
        $this->send('PATCH', '/api/me/hero', ['name' => 'Camille', 'look' => self::LOOK]);

        self::assertResponseStatusCodeSame(404);
    }

    #[DataProvider('invalidNames')]
    public function testNameIsChecked(string $name): void
    {
        $this->send('POST', '/api/me/hero', ['name' => $name, 'gender' => 'woman', 'look' => self::LOOK]);

        self::assertResponseStatusCodeSame(422);
    }

    /** @return iterable<string, array{string}> */
    public static function invalidNames(): iterable
    {
        yield 'vide' => ['   '];
        yield 'trop long' => [str_repeat('a', 21)];
        yield 'avec une balise' => ['<b>Lou</b>'];
    }

    private function createHero(): void
    {
        $this->send('POST', '/api/me/hero', ['name' => 'Camille', 'gender' => 'woman', 'look' => self::LOOK]);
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
