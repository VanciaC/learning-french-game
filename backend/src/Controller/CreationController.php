<?php

namespace App\Controller;

use App\Dto\CreationResponse;
use App\Dto\StartCreationRequest;
use App\Entity\Creation;
use App\Entity\Pattern;
use App\Entity\User;
use App\Exception\CreationAlreadyFinishedException;
use App\Exception\MissingButtonColorException;
use App\Exception\NotEnoughMaterialException;
use App\Exception\PatternLockedException;
use App\Exception\UnknownFabricException;
use App\Exception\WorkbenchFullException;
use App\Repository\CreationRepository;
use App\Repository\UserItemRepository;
use App\Service\Clientele;
use App\Service\CreationAbandoner;
use App\Service\CreationStarter;
use App\Service\GarmentPlanner;
use App\Service\GarmentPricer;
use App\Service\Workbench;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class CreationController extends AbstractController
{
    #[Route('/api/me/creations', name: 'api_me_creations', methods: ['GET'])]
    public function index(
        #[CurrentUser] User $user,
        CreationRepository $creations,
        UserItemRepository $userItems,
        Workbench $workbench,
        Clientele $clientele,
        GarmentPricer $pricer,
    ): JsonResponse {
        $ownedItemCodes = $userItems->findOwnedItemCodes($user);

        return $this->json([
            'capacity' => $workbench->getCapacityFor($user),
            'clients' => $clientele->countWaitingFor($user),
            'coinsBeforeNextClient' => $clientele->getCoinsBeforeNextFor($user),
            'creations' => array_map(
                fn (Creation $creation) => CreationResponse::fromCreation(
                    $creation,
                    $pricer->getPrice($creation, $ownedItemCodes),
                ),
                $creations->findUnsoldByUser($user),
            ),
        ]);
    }

    #[Route('/api/patterns/{id:pattern}/start', name: 'api_pattern_start', methods: ['POST'])]
    public function start(
        Pattern $pattern,
        #[MapRequestPayload] StartCreationRequest $request,
        #[CurrentUser] User $user,
        GarmentPlanner $planner,
        CreationStarter $starter,
    ): JsonResponse {
        try {
            $creation = $starter->start($user, $planner->plan($pattern, $request));
        } catch (UnknownFabricException) {
            return $this->json(['error' => 'Ce tissu n’existe pas'], Response::HTTP_NOT_FOUND);
        } catch (PatternLockedException) {
            return $this->json(['error' => 'Il te manque un outil pour ce modèle'], Response::HTTP_CONFLICT);
        } catch (WorkbenchFullException) {
            return $this->json(['error' => 'Finis d’abord un vêtement commencé'], Response::HTTP_CONFLICT);
        } catch (NotEnoughMaterialException) {
            return $this->json(['error' => 'Il te manque du tissu, du fil ou des boutons'], Response::HTTP_CONFLICT);
        } catch (MissingButtonColorException) {
            return $this->json(['error' => 'Choisis la couleur des boutons'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        return $this->json(CreationResponse::fromCreation($creation, null), Response::HTTP_CREATED);
    }

    #[Route('/api/me/creations/{id:creation}', name: 'api_me_creation_abandon', methods: ['DELETE'])]
    public function abandon(Creation $creation, #[CurrentUser] User $user, CreationAbandoner $abandoner): Response
    {
        if ($creation->getUser() !== $user) {
            throw $this->createNotFoundException();
        }

        try {
            $abandoner->abandon($user, $creation);
        } catch (CreationAlreadyFinishedException) {
            return $this->json(['error' => 'Ce vêtement est fini : vends-le ou garde-le'], Response::HTTP_CONFLICT);
        }

        return new Response(status: Response::HTTP_NO_CONTENT);
    }
}
