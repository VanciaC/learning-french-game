<?php

namespace App\Controller;

use App\Entity\Creation;
use App\Entity\User;
use App\Exception\CreationAlreadySoldException;
use App\Exception\CreationNotFinishedException;
use App\Exception\NoClientException;
use App\Service\Clientele;
use App\Service\CreationSeller;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class CreationSaleController extends AbstractController
{
    #[Route('/api/me/creations/{id:creation}/sell', name: 'api_me_creation_sell', methods: ['POST'])]
    public function __invoke(
        Creation $creation,
        #[CurrentUser] User $user,
        CreationSeller $seller,
        Clientele $clientele,
    ): JsonResponse {
        if ($creation->getUser() !== $user) {
            throw $this->createNotFoundException();
        }

        try {
            $seller->sell($user, $creation);
        } catch (CreationNotFinishedException) {
            return $this->json(['error' => 'Finis d’abord ce vêtement'], Response::HTTP_CONFLICT);
        } catch (CreationAlreadySoldException) {
            return $this->json(['error' => 'Ce vêtement est déjà vendu'], Response::HTTP_CONFLICT);
        } catch (NoClientException) {
            return $this->json(['error' => 'Pas de cliente pour l’instant'], Response::HTTP_CONFLICT);
        }

        return $this->json([
            'price' => $creation->getSoldPrice(),
            'coins' => $user->getCoins(),
            'clients' => $clientele->countWaitingFor($user),
        ]);
    }
}
