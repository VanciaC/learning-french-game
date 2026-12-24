<?php

namespace App\Service;

use App\Entity\Creation;
use App\Entity\Material;
use App\Entity\Pattern;
use App\Entity\User;
use App\Enum\Color;
use App\Enum\MaterialType;
use App\Exception\NotEnoughMaterialException;
use App\Exception\PatternLockedException;
use App\Repository\UserItemRepository;
use App\Repository\UserMaterialRepository;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

final readonly class CreationStarter
{
    public function __construct(
        private UserItemRepository $userItems,
        private UserMaterialRepository $userMaterials,
        private EntityManagerInterface $em,
    ) {
    }

    public function start(
        User $user,
        Pattern $pattern,
        Material $fabric,
        Color $color,
        ?Color $accentColor,
        Color $threadColor,
    ): Creation {
        return $this->em->wrapInTransaction(function () use ($user, $pattern, $fabric, $color, $accentColor, $threadColor): Creation {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);

            if (!$pattern->isUnlockedWith($this->userItems->findOwnedItemCodes($user))) {
                throw new PatternLockedException();
            }

            $this->takeFromStock($user, $fabric, $color, 1);
            if (null !== $accentColor) {
                $this->takeFromStock($user, $fabric, $accentColor, 1);
            }
            $this->takeFromStock($user, $this->findThread(), $threadColor, $pattern->getSpoolsWith($fabric));

            $creation = new Creation($user, $pattern, $fabric, $color, $accentColor, $threadColor);
            $this->em->persist($creation);

            return $creation;
        });
    }

    private function takeFromStock(User $user, Material $material, Color $color, int $quantity): void
    {
        $stock = $this->userMaterials->findOneBy([
            'user' => $user,
            'material' => $material,
            'color' => $color,
        ]) ?? throw new NotEnoughMaterialException();

        $stock->take($quantity);

        if (0 === $stock->getQuantity()) {
            $this->em->remove($stock);
        }
    }

    private function findThread(): Material
    {
        return $this->em->getRepository(Material::class)->findOneBy(['type' => MaterialType::Thread])
            ?? throw new \LogicException('Le fil manque dans la table material.');
    }
}
