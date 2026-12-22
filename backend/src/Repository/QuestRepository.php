<?php

namespace App\Repository;

use App\Entity\Course;
use App\Entity\Quest;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Quest>
 */
class QuestRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Quest::class);
    }

    /**
     * @return Quest[]
     */
    public function findByCourse(Course $course): array
    {
        return $this->createQueryBuilder('q')
            ->addSelect('a')
            ->innerJoin('q.activity', 'a')
            ->andWhere('a.course = :course')
            ->setParameter('course', $course)
            ->orderBy('q.id', 'ASC')
            ->getQuery()
            ->getResult();
    }
}
