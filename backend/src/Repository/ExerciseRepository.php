<?php

namespace App\Repository;

use App\Entity\Course;
use App\Entity\Exercise;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Exercise>
 */
class ExerciseRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Exercise::class);
    }

    /**
     * @return int[]
     */
    public function findQuestIdsWithExercises(Course $course): array
    {
        $ids = $this->createQueryBuilder('e')
            ->select('DISTINCT IDENTITY(e.quest)')
            ->innerJoin('e.quest', 'q')
            ->innerJoin('q.activity', 'a')
            ->andWhere('a.course = :course')
            ->setParameter('course', $course)
            ->getQuery()
            ->getSingleColumnResult();

        return array_map('intval', $ids);
    }
}
