<?php

namespace App\Controller;

use App\Dto\StartCreationRequest;
use App\Entity\Pattern;
use App\Entity\User;
use App\Exception\MaterialLockedException;
use App\Exception\MissingButtonColorException;
use App\Exception\NotEnoughCoinsException;
use App\Exception\StorageFullException;
use App\Exception\UnknownFabricException;
use App\Service\GarmentPlanner;
use App\Service\GarmentSupplier;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class GarmentSupplyController extends AbstractController
{
    #[Route('/api/patterns/{id:pattern}/supply', name: 'api_pattern_supply', methods: ['POST'])]
    public function __invoke(
        Pattern $pattern,
        #[MapRequestPayload] StartCreationRequest $request,
        #[CurrentUser] User $user,
        GarmentPlanner $planner,
        GarmentSupplier $supplier,
    ): JsonResponse {
        try {
            $supplier->buyMissing($user, $planner->plan($pattern, $request));
        } catch (UnknownFabricException) {
            return $this->json(['error' => 'Ce tissu n’existe pas'], Response::HTTP_NOT_FOUND);
        } catch (MissingButtonColorException) {
            return $this->json(['error' => 'Choisis la couleur des boutons'], Response::HTTP_UNPROCESSABLE_ENTITY);
        } catch (MaterialLockedException) {
            return $this->json(['error' => 'Il te manque un outil pour cette matière'], Response::HTTP_CONFLICT);
        } catch (StorageFullException) {
            return $this->json(['error' => 'Tu n’as plus de place pour ranger tout ça'], Response::HTTP_CONFLICT);
        } catch (NotEnoughCoinsException) {
            return $this->json(['error' => 'Il te manque des sous'], Response::HTTP_CONFLICT);
        }

        return $this->json(['coins' => $user->getCoins()], Response::HTTP_CREATED);
    }
}
