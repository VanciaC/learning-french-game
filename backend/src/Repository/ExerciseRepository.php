<?php

namespace App\Repository;

use App\Entity\Course;
use App\Entity\Exercise;
use App\Enum\Place;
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
     * Les thèmes travaillés dans chaque lieu du parcours. Sans l'académie, qui les mélange pour l'examen.
     *
     * @return list<array{place: Place, theme: string}>
     */
    public function findCourseThemes(Course $course): array
    {
        return $this->createQueryBuilder('e')
            ->select('DISTINCT a.place', 'e.theme')
            ->innerJoin('e.quest', 'q')
            ->innerJoin('q.activity', 'a')
            ->andWhere('a.course = :course')
            ->andWhere('a.place != :academy')
            ->setParameter('course', $course)
            ->setParameter('academy', Place::Academy)
            ->orderBy('a.place', 'ASC')
            ->addOrderBy('e.theme', 'ASC')
            ->getQuery()
            ->getArrayResult();
    }
}
