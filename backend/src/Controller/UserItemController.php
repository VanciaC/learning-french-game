<?php

namespace App\Controller;

use App\Dto\MoveItemRequest;
use App\Entity\Item;
use App\Entity\User;
use App\Repository\UserItemRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class UserItemController extends AbstractController
{
    #[Route('/api/me/items/{id:item}', name: 'api_me_item_move', methods: ['PATCH'])]
    public function move(
        Item $item,
        #[MapRequestPayload] MoveItemRequest $request,
        #[CurrentUser] User $user,
        UserItemRepository $userItems,
        EntityManagerInterface $em,
    ): JsonResponse {
        $userItem = $userItems->findOneBy(['user' => $user, 'item' => $item]);
        if (null === $userItem) {
            return $this->json(['error' => 'Tu n’as pas encore cet objet'], Response::HTTP_NOT_FOUND);
        }

        if ($request->placed) {
            $userItem->place();
        } else {
            $userItem->store();
        }
        $em->flush();

        return $this->json(['placed' => $userItem->isPlaced()]);
    }
}
