<?php

namespace App\Repository;

use App\Entity\Course;
use App\Entity\Quest;
use App\Entity\SeriesExercise;
use App\Entity\User;
use App\Enum\Place;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\ORM\QueryBuilder;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<SeriesExercise>
 */
class SeriesExerciseRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, SeriesExercise::class);
    }

    /**
     * Les réponses aux exercices de cette quête, même données dans un autre lieu, de la plus ancienne à la plus récente.
     *
     * @return list<array{exerciseId: int, theme: string, correct: bool}>
     */
    public function findAnswers(User $user, Quest $quest): array
    {
        return $this->createAnswersQuery($user)
            ->andWhere('e.quest = :quest')
            ->setParameter('quest', $quest)
            ->getQuery()
            ->getArrayResult();
    }

    /**
     * Les réponses données dans tous les lieux du parcours, de la plus ancienne à la plus récente.
     * Sans les essais : une page entière se réécrit à l'académie, pas entre deux questions de révision.
     *
     * @return list<array{exerciseId: int, theme: string, correct: bool, place: Place}>
     */
    public function findCourseAnswers(User $user, Course $course): array
    {
        return $this->createAnswersQuery($user)
            ->addSelect('a.place')
            ->innerJoin('e.quest', 'q')
            ->innerJoin('q.activity', 'a')
            ->andWhere('a.course = :course')
            ->andWhere('a.place != :academy')
            ->setParameter('course', $course)
            ->setParameter('academy', Place::Academy)
            ->getQuery()
            ->getArrayResult();
    }

    private function createAnswersQuery(User $user): QueryBuilder
    {
        return $this->createQueryBuilder('se')
            ->select('e.id AS exerciseId', 'e.theme', 'se.correct')
            ->innerJoin('se.series', 's')
            ->innerJoin('se.exercise', 'e')
            ->andWhere('s.user = :user')
            ->andWhere('se.answer IS NOT NULL')
            ->setParameter('user', $user)
            ->orderBy('s.id', 'ASC')
            ->addOrderBy('se.position', 'ASC');
    }
}
