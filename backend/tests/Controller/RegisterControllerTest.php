<?php

namespace App\Tests\Controller;

use App\Entity\Enrollment;
use App\Entity\User;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class RegisterControllerTest extends WebTestCase
{
    private const EMAIL = 'nouvelle@example.com';
    private const PASSWORD = 'motdepasse123';

    private KernelBrowser $client;

    protected function setUp(): void
    {
        $this->client = static::createClient();

        static::getContainer()->get(EntityManagerInterface::class)
            ->createQuery('DELETE FROM '.User::class.' u')
            ->execute();
    }

    public function testRegisterCreatesUser(): void
    {
        $this->register(self::EMAIL, self::PASSWORD);

        $this->assertResponseStatusCodeSame(201);

        $user = static::getContainer()->get(UserRepository::class)
            ->findOneBy(['email' => self::EMAIL]);

        $this->assertNotNull($user);
        $this->assertNotSame(self::PASSWORD, $user->getPassword());
        
        $enrollment = static::getContainer()->get(EntityManagerInterface::class)
            ->getRepository(Enrollment::class)
            ->findOneBy(['user' => $user]);

        $this->assertNotNull($enrollment);
        $this->assertSame('fr-c1', $enrollment->getCourse()->getCode());
    }

    public function testRegisterRejectsExistingEmail(): void
    {
        $this->register(self::EMAIL, self::PASSWORD);
        $this->register(self::EMAIL, self::PASSWORD);

        $this->assertResponseStatusCodeSame(409);
    }

    public function testRegisterRejectsInvalidData(): void
    {
        $this->register('pasunemail', 'court');

        $this->assertResponseStatusCodeSame(422);
    }

    private function register(string $email, string $password): void
    {
        $this->client->jsonRequest('POST', '/api/register', [
            'email' => $email,
            'password' => $password,
        ]);
    }
}