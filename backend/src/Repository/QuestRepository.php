<?php

namespace App\Repository;

use App\Entity\Course;
use App\Entity\Quest;
use App\Enum\Place;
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

    public function findOneByPlace(string $courseCode, Place $place): ?Quest
    {
        return $this->createQueryBuilder('q')
            ->innerJoin('q.activity', 'a')
            ->innerJoin('a.course', 'c')
            ->andWhere('c.code = :code')
            ->andWhere('a.place = :place')
            ->setParameter('code', $courseCode)
            ->setParameter('place', $place)
            ->getQuery()
            ->getOneOrNullResult();
    }
}
