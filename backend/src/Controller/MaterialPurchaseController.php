<?php

namespace App\Controller;

use App\Dto\BuyMaterialRequest;
use App\Entity\Material;
use App\Entity\User;
use App\Exception\MaterialLockedException;
use App\Exception\NotEnoughCoinsException;
use App\Exception\StorageFullException;
use App\Service\MaterialPurchaser;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class MaterialPurchaseController extends AbstractController
{
    #[Route('/api/materials/{id:material}/buy', name: 'api_material_buy', methods: ['POST'])]
    public function __invoke(
        Material $material,
        #[MapRequestPayload] BuyMaterialRequest $request,
        #[CurrentUser] User $user,
        MaterialPurchaser $purchaser,
    ): JsonResponse {
        try {
            $stock = $purchaser->buy($user, $material, $request->color, $request->quantity);
        } catch (MaterialLockedException) {
            return $this->json(['error' => 'Il te manque un outil pour cette matière'], Response::HTTP_CONFLICT);
        } catch (StorageFullException) {
            return $this->json(['error' => 'Tu n’as plus de place pour ranger tout ça'], Response::HTTP_CONFLICT);
        } catch (NotEnoughCoinsException) {
            return $this->json(['error' => 'Il te manque des sous'], Response::HTTP_CONFLICT);
        }

        return $this->json([
            'coins' => $user->getCoins(),
            'quantity' => $stock->getQuantity(),
        ], Response::HTTP_CREATED);
    }
}
