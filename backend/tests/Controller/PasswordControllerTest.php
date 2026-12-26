<?php

namespace App\Tests\Controller;

use App\Entity\ResetPasswordRequest;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Mime\Email;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

class PasswordControllerTest extends WebTestCase
{
    private const EMAIL = 'etourdie@example.com';
    private const OLD_PASSWORD = 'motdepasse123';
    private const NEW_PASSWORD = 'bobinedefil456';

    private KernelBrowser $client;

    protected function setUp(): void
    {
        $this->client = static::createClient();

        $this->getManager()->createQuery('DELETE FROM '.User::class.' u')->execute();

        $user = (new User())->setEmail(self::EMAIL);
        $user->setPassword(static::getContainer()->get(UserPasswordHasherInterface::class)->hashPassword($user, self::OLD_PASSWORD));
        $user->confirmEmail();
        $this->getManager()->persist($user);
        $this->getManager()->flush();
    }

    public function testSendsALinkThatChangesThePasswordOnce(): void
    {
        $token = $this->askForToken();

        $this->change($token, self::NEW_PASSWORD);
        $this->assertResponseStatusCodeSame(204);

        $this->assertSame(401, $this->login(self::OLD_PASSWORD));
        $this->assertSame(200, $this->login(self::NEW_PASSWORD));

        $this->change($token, 'encoreunautre789');
        $this->assertResponseStatusCodeSame(410);
        $this->assertSame(200, $this->login(self::NEW_PASSWORD));
    }

    public function testAnswersTheSameWhenTheAccountDoesNotExist(): void
    {
        $this->ask('inconnue@example.com');

        $this->assertResponseStatusCodeSame(202);
        $this->assertEmailCount(0);
    }

    public function testDoesNotFloodTheMailbox(): void
    {
        $this->ask(self::EMAIL);
        $this->assertEmailCount(1);

        $this->ask(self::EMAIL);
        $this->assertResponseStatusCodeSame(202);
        $this->assertEmailCount(0);
    }

    public function testRefusesAnExpiredLink(): void
    {
        $token = $this->askForToken();
        $this->getManager()
            ->createQuery('UPDATE '.ResetPasswordRequest::class.' r SET r.expiresAt = :past')
            ->setParameter('past', new \DateTimeImmutable('-1 minute'))
            ->execute();

        $this->change($token, self::NEW_PASSWORD);

        $this->assertResponseStatusCodeSame(410);
        $this->assertSame(200, $this->login(self::OLD_PASSWORD));
    }

    public function testKeepsNoTraceOfTheLinkInTheDatabase(): void
    {
        $token = $this->askForToken();

        $row = $this->getManager()->getConnection()->fetchAssociative('SELECT * FROM reset_password_request');

        $this->assertNotContains($token, $row);
        $this->assertStringNotContainsString(substr($token, 20), implode(' ', $row));
    }

    public function testRejectsInvalidData(): void
    {
        $this->ask('pasunemail');
        $this->assertResponseStatusCodeSame(422);

        $this->change('un-lien-invente', self::NEW_PASSWORD);
        $this->assertResponseStatusCodeSame(410);

        $this->change($this->askForToken(), 'court');
        $this->assertResponseStatusCodeSame(422);
    }

    private function askForToken(): string
    {
        $this->ask(self::EMAIL);
        $this->assertResponseStatusCodeSame(202);

        $email = $this->getMailerMessage();
        $this->assertInstanceOf(Email::class, $email);
        $this->assertEmailAddressContains($email, 'To', self::EMAIL);
        $this->assertEmailAddressContains($email, 'From', 'atelier@defilenmots.test');
        $this->assertMatchesRegularExpression('#http://localhost:5173/nouveau-mot-de-passe/\w{40}#', (string) $email->getTextBody());
        preg_match('#/nouveau-mot-de-passe/(\w+)#', (string) $email->getHtmlBody(), $matches);

        return $matches[1];
    }

    private function ask(string $email): void
    {
        $this->client->jsonRequest('POST', '/api/password-resets', ['email' => $email]);
    }

    private function change(string $token, string $password): void
    {
        $this->client->jsonRequest('PUT', '/api/password', ['token' => $token, 'password' => $password]);
    }

    private function login(string $password): int
    {
        $this->client->jsonRequest('POST', '/api/login', ['email' => self::EMAIL, 'password' => $password]);

        return $this->client->getResponse()->getStatusCode();
    }

    private function getManager(): EntityManagerInterface
    {
        return static::getContainer()->get(EntityManagerInterface::class);
    }
}
