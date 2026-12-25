<?php

namespace App\Controller;

use App\Dto\ForgotPasswordRequest;
use App\Dto\NewPasswordRequest;
use App\Exception\ExpiredLinkException;
use App\Exception\MailNotSentException;
use App\Service\PasswordResetter;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

final class PasswordController extends AbstractController
{
    public function __construct(private readonly PasswordResetter $resetter)
    {
    }

    /** 202 : la demande est reçue, que le compte existe ou non. */
    #[Route('/api/password-resets', name: 'api_password_reset_ask', methods: ['POST'])]
    public function ask(#[MapRequestPayload] ForgotPasswordRequest $request): Response
    {
        try {
            $this->resetter->sendLink($request->email);
        } catch (MailNotSentException) {
            return $this->json(['error' => 'Le mail n’est pas parti'], Response::HTTP_SERVICE_UNAVAILABLE);
        }

        return new JsonResponse(null, Response::HTTP_ACCEPTED);
    }

    #[Route('/api/password', name: 'api_password_change', methods: ['PUT'])]
    public function change(#[MapRequestPayload] NewPasswordRequest $request): Response
    {
        try {
            $this->resetter->changePassword($request->token, $request->password);
        } catch (ExpiredLinkException) {
            return $this->json(['error' => 'Ce lien ne marche plus'], Response::HTTP_GONE);
        }

        return new Response(status: Response::HTTP_NO_CONTENT);
    }
}
