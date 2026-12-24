<?php

namespace App\Service;

use App\Entity\Material;
use App\Entity\User;
use App\Enum\Color;
use App\Repository\UserItemRepository;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

/**
 * Vide les rangements : une matière se vend à moitié prix, ou se jette.
 */
final readonly class MaterialRemover
{
    public function __construct(
        private UserItemRepository $userItems,
        private MaterialStock $stock,
        private EntityManagerInterface $em,
    ) {
    }

    /**
     * @return int ce qu'il reste après la vente
     */
    public function sell(User $user, Material $material, Color $color, int $quantity): int
    {
        return $this->em->wrapInTransaction(function () use ($user, $material, $color, $quantity): int {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);

            $left = $this->stock->take($user, $material, $color, $quantity);
            $user->earnCoins($material->getResalePriceWith($this->userItems->findOwnedItemCodes($user)) * $quantity);

            return $left;
        });
    }

    /**
     * @return int ce qu'il reste après avoir jeté
     */
    public function discard(User $user, Material $material, Color $color, int $quantity): int
    {
        return $this->em->wrapInTransaction(function () use ($user, $material, $color, $quantity): int {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);

            return $this->stock->take($user, $material, $color, $quantity);
        });
    }
}
