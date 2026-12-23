<?php

namespace App\Controller;

use App\Dto\ItemResponse;
use App\Entity\Item;
use App\Entity\User;
use App\Repository\UserItemRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class ItemController extends AbstractController
{
    #[Route('/api/items', name: 'api_items', methods: ['GET'])]
    public function index(
        #[CurrentUser] User $user,
        EntityManagerInterface $em,
        UserItemRepository $userItems,
    ): JsonResponse {
        $ownedIds = $userItems->findOwnedItemIds($user);

        return $this->json(array_map(
            fn (Item $item) => ItemResponse::fromItem(
                $item,
                in_array($item->getId(), $ownedIds, true),
            ),
            $em->getRepository(Item::class)->findBy([], ['price' => 'ASC']),
        ));
    }
}
