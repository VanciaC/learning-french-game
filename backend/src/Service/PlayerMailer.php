<?php

namespace App\Service;

use App\Entity\User;
use App\Exception\MailNotSentException;
use Symfony\Bridge\Twig\Mime\TemplatedEmail;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;
use Symfony\Component\Mailer\MailerInterface;

/** Écrit à une joueuse. Chaque mail du jeu contient un lien vers une page. */
final readonly class PlayerMailer
{
    public function __construct(
        private MailerInterface $mailer,
        #[Autowire(env: 'FRONT_URL')]
        private string $frontUrl,
    ) {
    }

    /**
     * @param string $template Le nom du modèle dans templates/emails, sans son extension
     * @param string $path     L'adresse de la page, à partir de la racine du jeu
     */
    public function send(User $user, string $subject, string $template, #[\SensitiveParameter] string $path): void
    {
        $email = (new TemplatedEmail())
            ->to((string) $user->getEmail())
            ->subject($subject)
            ->htmlTemplate("emails/$template.html.twig")
            ->textTemplate("emails/$template.txt.twig")
            ->context([
                'name' => $user->getHero()?->getName(),
                'link' => rtrim($this->frontUrl, '/').$path,
            ]);

        try {
            $this->mailer->send($email);
        } catch (TransportExceptionInterface $exception) {
            throw new MailNotSentException(previous: $exception);
        }
    }
}
