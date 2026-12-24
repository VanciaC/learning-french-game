<?php

namespace App\Repository;

use App\Entity\Material;
use App\Entity\User;
use App\Entity\UserMaterial;
use App\Enum\Color;
use App\Enum\MaterialType;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<UserMaterial>
 */
class UserMaterialRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, UserMaterial::class);
    }

    /**
     * @return array<int, array<string, int>> quantité par matière, puis par couleur
     */
    public function findStock(User $user): array
    {
        $stock = [];
        foreach ($this->findBy(['user' => $user]) as $line) {
            $stock[$line->getMaterial()->getId()][$line->getColor()->value] = $line->getQuantity();
        }

        return $stock;
    }

    public function countOwned(User $user, Material $material, Color $color): int
    {
        $stock = $this->findOneBy(['user' => $user, 'material' => $material, 'color' => $color]);

        return $stock?->getQuantity() ?? 0;
    }

    public function countStored(User $user, MaterialType $type): int
    {
        return (int) $this->createQueryBuilder('um')
            ->select('SUM(um.quantity)')
            ->join('um.material', 'm')
            ->andWhere('um.user = :user')
            ->andWhere('m.type = :type')
            ->setParameter('user', $user)
            ->setParameter('type', $type)
            ->getQuery()
            ->getSingleScalarResult();
    }
}
