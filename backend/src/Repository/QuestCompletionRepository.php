<?php

namespace App\Repository;

use App\Entity\Course;
use App\Entity\QuestCompletion;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<QuestCompletion>
 */
class QuestCompletionRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, QuestCompletion::class);
    }

    /**
     * @return list<int>
     */
    public function findCompletedQuestIds(User $user, Course $course): array
    {
        $ids = $this->createQueryBuilder('c')
            ->select('q.id')
            ->innerJoin('c.quest', 'q')
            ->innerJoin('q.activity', 'a')
            ->andWhere('c.user = :user')
            ->andWhere('a.course = :course')
            ->setParameter('user', $user)
            ->setParameter('course', $course)
            ->getQuery()
            ->getSingleColumnResult();

        return array_map('intval', $ids);
    }
}
