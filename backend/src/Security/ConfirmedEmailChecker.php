<?php

namespace App\Security;

use App\Entity\User;
use App\Exception\UnconfirmedEmailException;
use Symfony\Component\Security\Core\Authentication\Token\TokenInterface;
use Symfony\Component\Security\Core\User\UserCheckerInterface;
use Symfony\Component\Security\Core\User\UserInterface;

/** À la connexion, refuse un compte dont l'adresse n'est pas confirmée. */
final class ConfirmedEmailChecker implements UserCheckerInterface
{
    public function checkPreAuth(UserInterface $user): void
    {
    }

    /** Après le mot de passe seulement : sans lui, personne n'apprend que ce compte existe. */
    public function checkPostAuth(UserInterface $user, ?TokenInterface $token = null): void
    {
        if ($user instanceof User && !$user->hasConfirmedEmail()) {
            throw new UnconfirmedEmailException('Adresse à confirmer');
        }
    }
}
