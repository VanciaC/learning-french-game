<?php

namespace App\Service;

use App\Entity\Material;
use App\Entity\User;
use App\Enum\Color;
use App\Exception\NotEnoughMaterialException;
use App\Repository\UserMaterialRepository;
use Doctrine\ORM\EntityManagerInterface;

final readonly class MaterialStock
{
    public function __construct(
        private UserMaterialRepository $userMaterials,
        private EntityManagerInterface $em,
    ) {
    }

    /**
     * À appeler dans une transaction, une fois la joueuse verrouillée.
     *
     * @return int ce qu'il reste après
     */
    public function take(User $user, Material $material, Color $color, int $quantity): int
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

        return $stock->getQuantity();
    }
}
