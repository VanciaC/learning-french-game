<?php

namespace App\EventListener;

use Lexik\Bundle\JWTAuthenticationBundle\Event\AuthenticationFailureEvent;
use Lexik\Bundle\JWTAuthenticationBundle\Events;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Core\Exception\TooManyLoginAttemptsAuthenticationException;

/** Trop d'essais n'est pas un mauvais mot de passe : 429, pour que la page puisse le dire. */
#[AsEventListener(event: Events::AUTHENTICATION_FAILURE)]
final class TooManyLoginsListener
{
    public function __invoke(AuthenticationFailureEvent $event): void
    {
        if ($event->getException() instanceof TooManyLoginAttemptsAuthenticationException) {
            $event->setResponse(new JsonResponse(['error' => 'Trop d’essais'], Response::HTTP_TOO_MANY_REQUESTS));
        }
    }
}
