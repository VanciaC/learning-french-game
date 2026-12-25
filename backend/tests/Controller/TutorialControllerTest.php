<?php

namespace App\Tests\Controller;

use App\Entity\Creation;
use App\Entity\Material;
use App\Entity\Pattern;
use App\Entity\Quest;
use App\Entity\Series;
use App\Entity\User;
use App\Entity\UserMaterial;
use App\Enum\Color;
use Doctrine\ORM\EntityManagerInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class TutorialControllerTest extends WebTestCase
{
    private KernelBrowser $client;
    private EntityManagerInterface $em;

    protected function setUp(): void
    {
        $this->client = static::createClient();
        // Le test et l'API partagent ainsi le même EntityManager d'une requête à l'autre.
        $this->client->disableReboot();
        $this->em = static::getContainer()->get(EntityManagerInterface::class);
        $this->em->createQuery('DELETE FROM '.User::class.' u')->execute();
    }

    public function testNewPlayerHasEverythingToDo(): void
    {
        self::assertSame(
            ['learn' => false, 'supply' => false, 'sew' => false, 'sell' => false],
            $this->fetchTutorial($this->createUser('joueuse@example.com')),
        );
    }

    public function testFinishedSeriesTicksTheFirstStep(): void
    {
        $user = $this->createUser('joueuse@example.com');
        $series = new Series($user, $this->em->getRepository(Quest::class)->findOneBy([]));
        $this->em->persist($series);
        $this->em->flush();

        self::assertFalse($this->fetchTutorial($user)['learn']);

        $series->finish(20);
        $this->em->flush();

        self::assertTrue($this->fetchTutorial($user)['learn']);
    }

    public function testFabricAndThreadTickTheSecondStep(): void
    {
        $user = $this->createUser('joueuse@example.com');
        $this->stock($user, 'cotton');

        self::assertFalse($this->fetchTutorial($user)['supply']);

        $this->stock($user, 'thread');

        self::assertTrue($this->fetchTutorial($user)['supply']);
    }

    public function testStartedGarmentIsNotSewnYet(): void
    {
        $user = $this->createUser('joueuse@example.com');
        $this->createGarment($user, [100]);

        // Le tissu est parti dans le vêtement, mais il a bien été acheté.
        self::assertSame(
            ['learn' => false, 'supply' => true, 'sew' => false, 'sell' => false],
            $this->fetchTutorial($user),
        );
    }

    public function testSoldGarmentTicksTheLastSteps(): void
    {
        $user = $this->createUser('joueuse@example.com');
        $creation = $this->createGarment($user, [100, 100]);

        self::assertSame(
            ['learn' => false, 'supply' => true, 'sew' => true, 'sell' => false],
            $this->fetchTutorial($user),
        );

        $creation->sell(40);
        $this->em->flush();

        self::assertTrue($this->fetchTutorial($user)['sell']);
    }

    public function testStepsOfAnotherAccountDoNotCount(): void
    {
        $this->createGarment($this->createUser('autre@example.com'), [100, 100]);

        self::assertFalse($this->fetchTutorial($this->createUser('joueuse@example.com'))['sew']);
    }

    private function createUser(string $email): User
    {
        $user = new User();
        $user->setEmail($email);
        $user->setPassword('inutile-ici');

        $this->em->persist($user);
        $this->em->flush();

        return $user;
    }

    /**
     * @param list<int> $scores
     */
    private function createGarment(User $user, array $scores): Creation
    {
        $creation = new Creation(
            $user,
            $this->em->getRepository(Pattern::class)->findOneBy(['code' => 'scrunchie']),
            $this->findMaterial('cotton'),
            Color::Sage,
            null,
            Color::Cream,
        );

        foreach ($scores as $score) {
            $creation->completeStep($creation->getCurrentStep(), $score);
        }

        $this->em->persist($creation);
        $this->em->flush();

        return $creation;
    }

    private function stock(User $user, string $code): void
    {
        $stock = new UserMaterial($user, $this->findMaterial($code), Color::Sage);
        $stock->add(1);
        $this->em->persist($stock);
        $this->em->flush();
    }

    private function findMaterial(string $code): Material
    {
        return $this->em->getRepository(Material::class)->findOneBy(['code' => $code]);
    }

    /**
     * @return array<string, bool>
     */
    private function fetchTutorial(User $user): array
    {
        $token = static::getContainer()->get(JWTTokenManagerInterface::class)->create($user);
        $this->client->jsonRequest('GET', '/api/me/tutorial', [], ['HTTP_AUTHORIZATION' => 'Bearer '.$token]);
        self::assertResponseIsSuccessful();

        return json_decode($this->client->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }
}
