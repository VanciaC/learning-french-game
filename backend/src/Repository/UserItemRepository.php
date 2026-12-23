<?php

namespace App\Repository;

use App\Entity\User;
use App\Entity\UserItem;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<UserItem>
 */
class UserItemRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, UserItem::class);
    }

    /**
     * @return list<int>
     */
    public function findOwnedItemIds(User $user): array
    {
        $ids = $this->createQueryBuilder('ui')
            ->select('IDENTITY(ui.item)')
            ->andWhere('ui.user = :user')
            ->setParameter('user', $user)
            ->getQuery()
            ->getSingleColumnResult();

        return array_map('intval', $ids);
    }

    /**
     * @return list<string>
     */
    public function findOwnedItemCodes(User $user): array
    {
        return $this->createQueryBuilder('ui')
            ->select('i.code')
            ->join('ui.item', 'i')
            ->andWhere('ui.user = :user')
            ->setParameter('user', $user)
            ->getQuery()
            ->getSingleColumnResult();
    }
}
