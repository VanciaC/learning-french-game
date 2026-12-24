<?php

namespace App\Controller;

use App\Dto\RemoveMaterialRequest;
use App\Entity\Material;
use App\Entity\User;
use App\Exception\NotEnoughMaterialException;
use App\Service\MaterialRemover;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class MaterialRemovalController extends AbstractController
{
    #[Route('/api/materials/{id:material}/sell', name: 'api_material_sell', methods: ['POST'])]
    public function sell(
        Material $material,
        #[MapRequestPayload] RemoveMaterialRequest $request,
        #[CurrentUser] User $user,
        MaterialRemover $remover,
    ): JsonResponse {
        try {
            $left = $remover->sell($user, $material, $request->color, $request->quantity);
        } catch (NotEnoughMaterialException) {
            return $this->refuse();
        }

        return $this->json(['coins' => $user->getCoins(), 'quantity' => $left]);
    }

    #[Route('/api/materials/{id:material}/discard', name: 'api_material_discard', methods: ['POST'])]
    public function discard(
        Material $material,
        #[MapRequestPayload] RemoveMaterialRequest $request,
        #[CurrentUser] User $user,
        MaterialRemover $remover,
    ): JsonResponse {
        try {
            $left = $remover->discard($user, $material, $request->color, $request->quantity);
        } catch (NotEnoughMaterialException) {
            return $this->refuse();
        }

        return $this->json(['coins' => $user->getCoins(), 'quantity' => $left]);
    }

    private function refuse(): JsonResponse
    {
        return $this->json(['error' => 'Tu n’en as pas autant en stock'], Response::HTTP_CONFLICT);
    }
}
