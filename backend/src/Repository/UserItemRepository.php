<?php

namespace App\Repository;

use App\Entity\Item;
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

    /** Vrai quand la joueuse possède tout le catalogue : outils, décorations et papiers peints. */
    public function hasEverything(User $user): bool
    {
        return $this->count(['user' => $user]) === $this->getEntityManager()->getRepository(Item::class)->count();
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
