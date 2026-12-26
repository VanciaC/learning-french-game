<?php

namespace App\Service;

use App\Exception\ExpiredLinkException;
use App\Exception\MailNotSentException;
use App\Repository\UserRepository;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use SymfonyCasts\Bundle\ResetPassword\Exception\ResetPasswordExceptionInterface;
use SymfonyCasts\Bundle\ResetPassword\Exception\TooManyPasswordRequestsException;
use SymfonyCasts\Bundle\ResetPassword\ResetPasswordHelperInterface;

final readonly class PasswordResetter
{
    public function __construct(
        private UserRepository $users,
        private ResetPasswordHelperInterface $links,
        private PlayerMailer $mailer,
        private UserPasswordHasherInterface $hasher,
    ) {
    }

    /**
     * Ne dit jamais si le compte existe : on ne doit pas pouvoir deviner qui joue.
     */
    public function sendLink(string $email): void
    {
        $user = $this->users->findOneBy(['email' => $email]);

        if (null === $user) {
            return;
        }

        try {
            $token = $this->links->generateResetToken($user)->getToken();
        } catch (TooManyPasswordRequestsException) {
            // Un lien vient de partir : il marche encore.
            return;
        }

        try {
            $this->mailer->send($user, 'Ton nouveau mot de passe', 'password_reset', '/nouveau-mot-de-passe/'.$token);
        } catch (MailNotSentException $exception) {
            // Sans mail, la demande ne sert à rien, et elle bloquerait la suivante.
            $this->links->removeResetRequest($token);

            throw $exception;
        }
    }

    public function changePassword(#[\SensitiveParameter] string $token, #[\SensitiveParameter] string $password): void
    {
        try {
            $user = $this->links->validateTokenAndFetchUser($token);
        } catch (ResetPasswordExceptionInterface) {
            throw new ExpiredLinkException();
        }

        // Le lien est arrivé dans sa boîte : l'adresse est bien la sienne.
        $user->confirmEmail();
        $this->users->upgradePassword($user, $this->hasher->hashPassword($user, $password));
        $this->links->removeResetRequest($token);
    }
}
