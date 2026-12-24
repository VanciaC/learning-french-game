<?php

namespace App\Controller;

use App\Dto\CompleteStepRequest;
use App\Dto\CreationResponse;
use App\Entity\Creation;
use App\Entity\User;
use App\Exception\UnexpectedStepException;
use App\Repository\UserItemRepository;
use App\Service\GarmentPricer;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class CreationStepController extends AbstractController
{
    #[Route('/api/me/creations/{id:creation}/steps', name: 'api_me_creation_step', methods: ['POST'])]
    public function complete(
        Creation $creation,
        #[MapRequestPayload] CompleteStepRequest $request,
        #[CurrentUser] User $user,
        EntityManagerInterface $em,
        GarmentPricer $pricer,
        UserItemRepository $userItems,
    ): JsonResponse {
        if ($creation->getUser() !== $user) {
            throw $this->createNotFoundException();
        }

        try {
            $creation->completeStep($request->step, $request->score);
        } catch (UnexpectedStepException) {
            return $this->json(['error' => 'Ce n’est pas l’étape à faire maintenant'], Response::HTTP_CONFLICT);
        }

        $em->flush();

        $price = $pricer->getPrice($creation, $userItems->findOwnedItemCodes($user));

        return $this->json(CreationResponse::fromCreation($creation, $price));
    }
}
