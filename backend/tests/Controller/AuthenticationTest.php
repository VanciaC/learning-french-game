<?php

namespace App\Tests\Controller;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

class AuthenticationTest extends WebTestCase
{
    private const EMAIL = 'joueuse@example.com';
    private const PASSWORD = 'motdepasse123';

    private KernelBrowser $client;

    protected function setUp(): void
    {
        $this->client = static::createClient();
        $container = static::getContainer();
        $em = $container->get(EntityManagerInterface::class);

        $em->createQuery('DELETE FROM '.User::class.' u')->execute();

        $user = new User();
        $user->setEmail(self::EMAIL);
        $user->setPassword(
            $container->get(UserPasswordHasherInterface::class)
                ->hashPassword($user, self::PASSWORD)
        );

        $em->persist($user);
        $em->flush();
    }

    public function testLoginReturnsToken(): void
    {
        $this->login(self::PASSWORD);

        $this->assertResponseIsSuccessful();
        $this->assertNotEmpty($this->responseData()['token']);
    }

    public function testLoginRejectsWrongPassword(): void
    {
        $this->login('mauvais-mot-de-passe');

        $this->assertResponseStatusCodeSame(401);
    }

    public function testMeRequiresToken(): void
    {
        $this->client->request('GET', '/api/me');

        $this->assertResponseStatusCodeSame(401);
    }

    public function testMeReturnsLoggedInUser(): void
    {
        $this->login(self::PASSWORD);
        $token = $this->responseData()['token'];

        $this->client->request('GET', '/api/me', server: [
            'HTTP_AUTHORIZATION' => 'Bearer '.$token,
        ]);

        $this->assertResponseIsSuccessful();
        $this->assertSame(self::EMAIL, $this->responseData()['email']);
        $this->assertSame(0, $this->responseData()['coins']);
    }

    private function login(string $password): void
    {
        $this->client->jsonRequest('POST', '/api/login', [
            'email' => self::EMAIL,
            'password' => $password,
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
