<?php

namespace App\Tests\Controller;

use App\Entity\User;
use App\Service\ConfirmationLink;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\UriSigner;
use Symfony\Component\Mime\Email;

class ConfirmationControllerTest extends WebTestCase
{
    private const EMAIL = 'nouvelle@example.com';
    private const PASSWORD = 'motdepasse123';

    private KernelBrowser $client;

    protected function setUp(): void
    {
        $this->client = static::createClient();
        $this->getManager()->createQuery('DELETE FROM '.User::class.' u')->execute();
        // Les compteurs survivent d'un lancement à l'autre.
        static::getContainer()->get('cache.rate_limiter')->clear();
    }

    public function testOpensTheAccountWithTheLinkOfTheMail(): void
    {
        $link = $this->registerAndReadLink();
        $this->assertSame(403, $this->login(self::PASSWORD));

        $this->confirm($link);
        $this->assertResponseStatusCodeSame(204);
        $this->assertSame(200, $this->login(self::PASSWORD));

        // Un double clic, ou une boîte mail qui ouvre le lien avant la joueuse, ne gêne personne.
        $this->confirm($link);
        $this->assertResponseStatusCodeSame(204);
    }

    public function testDoesNotRevealTheAccountWithoutThePassword(): void
    {
        $this->registerAndReadLink();

        $this->assertSame(401, $this->login('mauvais-mot-de-passe'));
    }

    public function testRefusesALinkChangedByHand(): void
    {
        $link = $this->registerAndReadLink();
        $id = $this->findUser()->getId();

        $this->confirm(str_replace("compte=$id", 'compte='.($id + 1), $link));
        $this->assertResponseStatusCodeSame(410);

        $this->confirm('/confirmer-mon-compte?compte='.$id);
        $this->assertResponseStatusCodeSame(410);

        $this->assertSame(403, $this->login(self::PASSWORD));
    }

    public function testRefusesAnExpiredLinkOrAnotherPage(): void
    {
        $this->registerAndReadLink();
        $signer = static::getContainer()->get(UriSigner::class);
        $id = $this->findUser()->getId();

        $this->confirm($signer->sign('/confirmer-mon-compte?compte='.$id, new \DateTimeImmutable('-1 minute')));
        $this->assertResponseStatusCodeSame(410);

        $this->confirm($signer->sign('/ailleurs?compte='.$id));
        $this->assertResponseStatusCodeSame(410);
    }

    public function testRefusesTheLinkOfADeletedAccount(): void
    {
        $this->registerAndReadLink();
        $link = static::getContainer()->get(ConfirmationLink::class)->createFor($this->findUser());
        $this->getManager()->createQuery('DELETE FROM '.User::class.' u')->execute();

        $this->confirm($link);

        $this->assertResponseStatusCodeSame(410);
    }

    public function testSendsTheMailAgainThreeTimesAtMost(): void
    {
        $this->registerAndReadLink();

        foreach ([1, 1, 1, 0] as $count) {
            $this->sendAgain(self::EMAIL);
            $this->assertResponseStatusCodeSame(202);
            $this->assertEmailCount($count);
        }
    }

    public function testAnswersTheSameWhenThereIsNothingToConfirm(): void
    {
        $this->sendAgain('inconnue@example.com');
        $this->assertResponseStatusCodeSame(202);
        $this->assertEmailCount(0);

        $this->confirm($this->registerAndReadLink());
        $this->sendAgain(self::EMAIL);
        $this->assertResponseStatusCodeSame(202);
        $this->assertEmailCount(0);
    }

    public function testANewPasswordConfirmsTheAddressToo(): void
    {
        $this->registerAndReadLink();
        $this->client->jsonRequest('POST', '/api/password-resets', ['email' => self::EMAIL]);
        preg_match('#/nouveau-mot-de-passe/(\w+)#', $this->readMail(), $matches);

        $this->client->jsonRequest('PUT', '/api/password', ['token' => $matches[1], 'password' => 'bobinedefil456']);

        $this->assertResponseStatusCodeSame(204);
        $this->assertSame(200, $this->login('bobinedefil456'));
    }

    private function registerAndReadLink(): string
    {
        $this->client->jsonRequest('POST', '/api/register', ['email' => self::EMAIL, 'password' => self::PASSWORD]);
        $this->assertResponseStatusCodeSame(201);

        $text = $this->readMail();
        $this->assertStringContainsString('Ton compte est bien créé', $text);
        $this->assertSame(1, preg_match('#http://localhost:5173(/confirmer-mon-compte\S+)#', $text, $matches));

        return $matches[1];
    }

    private function readMail(): string
    {
        $email = $this->getMailerMessage();
        $this->assertInstanceOf(Email::class, $email);
        $this->assertEmailAddressContains($email, 'To', self::EMAIL);

        return (string) $email->getTextBody();
    }

    private function sendAgain(string $email): void
    {
        $this->client->jsonRequest('POST', '/api/confirmation-mails', ['email' => $email]);
    }

    private function confirm(string $link): void
    {
        $this->client->jsonRequest('PUT', '/api/confirmation', ['link' => $link]);
    }

    private function login(string $password): int
    {
        $this->client->jsonRequest('POST', '/api/login', ['email' => self::EMAIL, 'password' => $password]);

        return $this->client->getResponse()->getStatusCode();
    }

    private function findUser(): User
    {
        return $this->getManager()->getRepository(User::class)->findOneBy(['email' => self::EMAIL]);
    }

    private function getManager(): EntityManagerInterface
    {
        return static::getContainer()->get(EntityManagerInterface::class);
    }
}
