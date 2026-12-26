<?php

namespace App\EventListener;

use App\Exception\UnconfirmedEmailException;
use Lexik\Bundle\JWTAuthenticationBundle\Event\AuthenticationFailureEvent;
use Lexik\Bundle\JWTAuthenticationBundle\Events;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Core\Exception\TooManyLoginAttemptsAuthenticationException;

/** Tous les refus ne sont pas un mauvais mot de passe : un code à part, pour que la page puisse le dire. */
#[AsEventListener(event: Events::AUTHENTICATION_FAILURE)]
final class LoginFailureListener
{
    public function __invoke(AuthenticationFailureEvent $event): void
    {
        $exception = $event->getException();

        if ($exception instanceof TooManyLoginAttemptsAuthenticationException) {
            $event->setResponse(new JsonResponse(['error' => 'Trop d’essais'], Response::HTTP_TOO_MANY_REQUESTS));
        }

        if ($exception instanceof UnconfirmedEmailException) {
            $event->setResponse(new JsonResponse(['error' => 'Adresse à confirmer'], Response::HTTP_FORBIDDEN));
        }
    }
}
