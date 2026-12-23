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
     * @return array<int, UserItem> les objets de la joueuse, rangés par id d'objet
     */
    public function findByUserIndexedByItem(User $user): array
    {
        $indexed = [];
        foreach ($this->findBy(['user' => $user]) as $userItem) {
            $indexed[$userItem->getItem()->getId()] = $userItem;
        }

        return $indexed;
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
