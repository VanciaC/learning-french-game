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
     * @return list<Creation> les plus récentes d'abord
     */
    public function findByUser(User $user): array
    {
        return $this->createQueryBuilder('c')
            ->addSelect('p', 'f')
            ->join('c.pattern', 'p')
            ->join('c.fabric', 'f')
            ->andWhere('c.user = :user')
            ->setParameter('user', $user)
            ->orderBy('c.id', 'DESC')
            ->getQuery()
            ->getResult();
    }
}
