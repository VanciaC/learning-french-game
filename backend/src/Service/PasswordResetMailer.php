<?php

namespace App\Service;

use App\Entity\User;
use App\Exception\MailNotSentException;
use Symfony\Bridge\Twig\Mime\TemplatedEmail;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;
use Symfony\Component\Mailer\MailerInterface;

final readonly class PasswordResetMailer
{
    public function __construct(
        private MailerInterface $mailer,
        #[Autowire(env: 'FRONT_URL')]
        private string $frontUrl,
    ) {
    }

    public function send(User $user, #[\SensitiveParameter] string $token): void
    {
        $email = (new TemplatedEmail())
            ->to((string) $user->getEmail())
            ->subject('Ton nouveau mot de passe')
            ->htmlTemplate('emails/password_reset.html.twig')
            ->textTemplate('emails/password_reset.txt.twig')
            ->context([
                'name' => $user->getHero()?->getName(),
                'link' => rtrim($this->frontUrl, '/').'/nouveau-mot-de-passe/'.$token,
            ]);

        try {
            $this->mailer->send($email);
        } catch (TransportExceptionInterface $exception) {
            throw new MailNotSentException(previous: $exception);
        }
    }
}
