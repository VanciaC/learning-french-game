<?php

namespace App\Service;

use App\Entity\Item;
use App\Entity\User;
use App\Entity\UserItem;
use App\Exception\ItemAlreadyOwnedException;
use App\Exception\ShopClosedException;
use App\Repository\UserItemRepository;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

final readonly class ItemPurchaser
{
    public function __construct(
        private VillageDay $day,
        private UserItemRepository $userItems,
        private EntityManagerInterface $em,
    ) {
    }

    public function buy(User $user, Item $item): UserItem
    {
        return $this->em->wrapInTransaction(function () use ($user, $item): UserItem {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);

            if ($this->day->isNightFor($user)) {
                throw new ShopClosedException();
            }

            if ($this->userItems->findOneBy(['user' => $user, 'item' => $item])) {
                throw new ItemAlreadyOwnedException();
            }

            $price = $item->getPrice();
            $user->spendCoins($price);

            $userItem = new UserItem($user, $item, $price);
            $this->em->persist($userItem);

            return $userItem;
        });
    }
}
