<?php

namespace App\Service;

use App\Entity\Material;
use App\Entity\User;
use App\Entity\UserMaterial;
use App\Enum\Color;
use App\Exception\MaterialLockedException;
use App\Exception\StorageFullException;
use App\Repository\UserItemRepository;
use App\Repository\UserMaterialRepository;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

final readonly class MaterialPurchaser
{
    public function __construct(
        private UserItemRepository $userItems,
        private UserMaterialRepository $userMaterials,
        private MaterialPricer $pricer,
        private EntityManagerInterface $em,
    ) {
    }

    public function buy(User $user, Material $material, Color $color, int $quantity): UserMaterial
    {
        return $this->em->wrapInTransaction(function () use ($user, $material, $color, $quantity): UserMaterial {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);

            $ownedItemCodes = $this->userItems->findOwnedItemCodes($user);
            if (!$material->isUnlockedWith($ownedItemCodes)) {
                throw new MaterialLockedException();
            }

            $type = $material->getType();
            $stored = $this->userMaterials->countStored($user, $type);
            if ($stored + $quantity > $type->getCapacityWith($ownedItemCodes)) {
                throw new StorageFullException();
            }

            $user->spendCoins($this->pricer->getPrice($user, $material, $ownedItemCodes) * $quantity);

            $stock = $this->userMaterials->findOneBy([
                'user' => $user,
                'material' => $material,
                'color' => $color,
            ]) ?? new UserMaterial($user, $material, $color);

            $stock->add($quantity);
            $this->em->persist($stock);

            return $stock;
        });
    }
}
