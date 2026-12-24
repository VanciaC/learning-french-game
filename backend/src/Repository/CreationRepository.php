<?php

namespace App\Repository;

use App\Entity\Creation;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Creation>
 */
class CreationRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Creation::class);
    }

    /**
     * @return list<Creation> celles qui ne sont pas vendues, les plus récentes d'abord
     */
    public function findUnsoldByUser(User $user): array
    {
        return $this->createQueryBuilder('c')
            ->addSelect('p', 'f')
            ->join('c.pattern', 'p')
            ->join('c.fabric', 'f')
            ->andWhere('c.user = :user')
            ->andWhere('c.soldAt IS NULL')
            ->setParameter('user', $user)
            ->orderBy('c.id', 'DESC')
            ->getQuery()
            ->getResult();
    }

    public function countSoldBy(User $user): int
    {
        return (int) $this->createQueryBuilder('c')
            ->select('COUNT(c.id)')
            ->andWhere('c.user = :user')
            ->andWhere('c.soldAt IS NOT NULL')
            ->setParameter('user', $user)
            ->getQuery()
            ->getSingleScalarResult();
    }
}
