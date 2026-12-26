<?php

namespace App\Service;

use App\Entity\User;
use App\Exception\ExpiredLinkException;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\DependencyInjection\Attribute\Target;
use Symfony\Component\RateLimiter\RateLimiterFactoryInterface;

/** Vérifie qu'une adresse mail appartient bien à celle qui l'a donnée. */
final readonly class EmailConfirmation
{
    public function __construct(
        private UserRepository $users,
        private ConfirmationLink $link,
        private PlayerMailer $mailer,
        private EntityManagerInterface $em,
        #[Target('confirmation_mail.limiter')]
        private RateLimiterFactoryInterface $limiter,
    ) {
    }

    public function sendTo(User $user): void
    {
        $this->mailer->send($user, 'Ton compte est créé, confirme ton adresse', 'confirmation', $this->link->createFor($user));
    }

    /**
     * Ne dit jamais si le compte existe, ni s'il est déjà confirmé.
     */
    public function sendAgain(string $email): void
    {
        $user = $this->users->findOneBy(['email' => $email]);

        if (null === $user || $user->hasConfirmedEmail()) {
            return;
        }

        if (!$this->limiter->create((string) $user->getId())->consume()->isAccepted()) {
            // Plusieurs liens viennent de partir : ils marchent encore.
            return;
        }

        $this->sendTo($user);
    }

    public function confirm(#[\SensitiveParameter] string $link): void
    {
        $user = $this->users->find($this->link->readUserId($link)) ?? throw new ExpiredLinkException();

        $user->confirmEmail();
        $this->em->flush();
    }
}
