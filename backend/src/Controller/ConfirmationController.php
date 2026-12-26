<?php

namespace App\Controller;

use App\Dto\ConfirmationMailRequest;
use App\Dto\ConfirmEmailRequest;
use App\Exception\ExpiredLinkException;
use App\Exception\MailNotSentException;
use App\Service\EmailConfirmation;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

final class ConfirmationController extends AbstractController
{
    public function __construct(private readonly EmailConfirmation $confirmation)
    {
    }

    /** 202 : la demande est reçue, que le compte existe ou non. */
    #[Route('/api/confirmation-mails', name: 'api_confirmation_mail', methods: ['POST'])]
    public function sendAgain(#[MapRequestPayload] ConfirmationMailRequest $request): Response
    {
        try {
            $this->confirmation->sendAgain($request->email);
        } catch (MailNotSentException) {
            return $this->json(['error' => 'Le mail n’est pas parti'], Response::HTTP_SERVICE_UNAVAILABLE);
        }

        return new JsonResponse(null, Response::HTTP_ACCEPTED);
    }

    #[Route('/api/confirmation', name: 'api_confirmation', methods: ['PUT'])]
    public function confirm(#[MapRequestPayload] ConfirmEmailRequest $request): Response
    {
        try {
            $this->confirmation->confirm($request->link);
        } catch (ExpiredLinkException) {
            return $this->json(['error' => 'Ce lien ne marche plus'], Response::HTTP_GONE);
        }

        return new Response(status: Response::HTTP_NO_CONTENT);
    }
}
