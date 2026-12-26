<?php

namespace App\Controller;

use App\Dto\RegisterRequest;
use App\Exception\EmailAlreadyUsedException;
use App\Exception\MailNotSentException;
use App\Service\UserRegistration;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

class RegisterController extends AbstractController
{
    #[Route('/api/register', name: 'api_register', methods: ['POST'])]
    public function __invoke(
        #[MapRequestPayload] RegisterRequest $request,
        UserRegistration $registration,
    ): JsonResponse {
        try {
            $user = $registration->register($request->email, $request->password);
        } catch (EmailAlreadyUsedException) {
            return $this->json(['error' => 'Cet email est déjà utilisé'], Response::HTTP_CONFLICT);
        } catch (MailNotSentException) {
            return $this->json(['error' => 'Le mail n’est pas parti'], Response::HTTP_SERVICE_UNAVAILABLE);
        }

        return $this->json(
            ['id' => $user->getId(), 'email' => $user->getEmail()],
            Response::HTTP_CREATED,
        );
    }
}
