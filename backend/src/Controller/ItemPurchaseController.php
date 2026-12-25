<?php

namespace App\Controller;

use App\Entity\Item;
use App\Entity\User;
use App\Exception\ItemAlreadyOwnedException;
use App\Exception\NotEnoughCoinsException;
use App\Exception\ShopClosedException;
use App\Service\ItemPurchaser;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class ItemPurchaseController extends AbstractController
{
    #[Route('/api/items/{id:item}/buy', name: 'api_item_buy', methods: ['POST'])]
    public function __invoke(
        Item $item,
        #[CurrentUser] User $user,
        ItemPurchaser $purchaser,
    ): JsonResponse {
        try {
            $purchaser->buy($user, $item);
        } catch (ItemAlreadyOwnedException) {
            return $this->json(['error' => 'Tu as déjà cet objet'], Response::HTTP_CONFLICT);
        } catch (ShopClosedException) {
            return $this->json(['error' => 'La nuit, Lucette ne vend ni outils ni déco'], Response::HTTP_CONFLICT);
        } catch (NotEnoughCoinsException) {
            return $this->json(['error' => 'Il te manque des sous'], Response::HTTP_CONFLICT);
        }

        return $this->json(['coins' => $user->getCoins()], Response::HTTP_CREATED);
    }
}
