<?php

namespace App\Tests\Controller;

use App\Entity\Course;
use App\Entity\Creation;
use App\Entity\Enrollment;
use App\Entity\Item;
use App\Entity\Material;
use App\Entity\Pattern;
use App\Entity\User;
use App\Entity\UserItem;
use App\Enum\Color;
use Doctrine\ORM\EntityManagerInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class CreationSaleControllerTest extends WebTestCase
{
    private KernelBrowser $client;
    private EntityManagerInterface $em;

    protected function setUp(): void
    {
        $this->client = static::createClient();
        $this->em = static::getContainer()->get(EntityManagerInterface::class);
        $this->em->createQuery('DELETE FROM '.User::class.' u')->execute();
    }

    public function testSaleGivesCoinsAndUsesAClient(): void
    {
        $user = $this->createUser('joueuse@example.com', 250);
        $id = $this->createGarment($user, [100, 100]);
        $token = $this->createToken($user);

        $this->send($token, 'GET', '/api/me/creations');
        self::assertSame(6, $this->responseData()['clients']);
        self::assertSame(50, $this->responseData()['coinsBeforeNextClient']);
        self::assertSame(40, $this->responseData()['creations'][0]['price']);

        $this->send($token, 'POST', "/api/me/creations/$id/sell");
        self::assertSame(['price' => 40, 'coins' => 40, 'clients' => 5], $this->responseData());

        $this->send($token, 'GET', '/api/me/creations');
        self::assertSame([], $this->responseData()['creations']);

        $this->send($token, 'POST', "/api/me/creations/$id/sell");
        self::assertResponseStatusCodeSame(409);
    }

    public function testUnfinishedGarmentCannotBeSold(): void
    {
        $user = $this->createUser('joueuse@example.com', 500);
        $id = $this->createGarment($user, [100]);

        $this->send($this->createToken($user), 'POST', "/api/me/creations/$id/sell");

        self::assertResponseStatusCodeSame(409);
    }

    public function testSaleNeedsAClient(): void
    {
        $user = $this->createUser('joueuse@example.com', 49);
        $first = $this->createGarment($user, [100, 100]);
        $second = $this->createGarment($user, [100, 100]);
        $token = $this->createToken($user);

        // La première cliente vient par curiosité, la suivante se mérite.
        $this->send($token, 'POST', "/api/me/creations/$first/sell");
        self::assertResponseIsSuccessful();
        $this->send($token, 'POST', "/api/me/creations/$second/sell");

        self::assertResponseStatusCodeSame(409);
        self::assertSame(['error' => 'Pas de cliente pour l’instant'], $this->responseData());
    }

    public function testAClientAlwaysComesOnceEverythingIsBought(): void
    {
        $user = $this->createUser('joueuse@example.com', 0);
        foreach ($this->em->getRepository(Item::class)->findAll() as $item) {
            $this->em->persist(new UserItem($user, $item, $item->getPrice()));
        }
        $first = $this->createGarment($user, [100, 100]);
        $second = $this->createGarment($user, [100, 100]);
        $token = $this->createToken($user);

        $this->send($token, 'POST', "/api/me/creations/$first/sell");
        $this->send($token, 'POST', "/api/me/creations/$second/sell");
        self::assertResponseIsSuccessful();

        $this->send($token, 'GET', '/api/me/creations');
        self::assertSame(1, $this->responseData()['clients']);
        self::assertNull($this->responseData()['coinsBeforeNextClient']);
    }

    public function testGarmentOfAnotherAccountIsNotFound(): void
    {
        $id = $this->createGarment($this->createUser('autre@example.com', 500), [100, 100]);
        $user = $this->createUser('joueuse@example.com', 500);

        $this->send($this->createToken($user), 'POST', "/api/me/creations/$id/sell");

        self::assertResponseStatusCodeSame(404);
    }

    private function createUser(string $email, int $earnedCoins): User
    {
        $user = new User();
        $user->setEmail($email);
        $user->setPassword('inutile-ici');

        $enrollment = new Enrollment($user, $this->em->getRepository(Course::class)->findOneBy([]));
        $enrollment->addEarnings($earnedCoins);

        $this->em->persist($user);
        $this->em->persist($enrollment);
        $this->em->flush();

        return $user;
    }

    /**
     * @param list<int> $scores
     */
    private function createGarment(User $user, array $scores): int
    {
        $creation = new Creation(
            $user,
            $this->em->getRepository(Pattern::class)->findOneBy(['code' => 'scrunchie']),
            $this->em->getRepository(Material::class)->findOneBy(['code' => 'cotton']),
            Color::Sage,
            null,
            Color::Cream,
            materialsValue: 25,
        );

        foreach ($scores as $score) {
            $creation->completeStep($creation->getCurrentStep(), $score);
        }

        $this->em->persist($creation);
        $this->em->flush();

        return $creation->getId();
    }

    private function createToken(User $user): string
    {
        return static::getContainer()->get(JWTTokenManagerInterface::class)->create($user);
    }

    private function send(string $token, string $method, string $uri): void
    {
        $this->client->jsonRequest($method, $uri, [], ['HTTP_AUTHORIZATION' => 'Bearer '.$token]);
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
