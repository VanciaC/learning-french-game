<?php

namespace App\Repository;

use App\Entity\Quest;
use App\Entity\SeriesExercise;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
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
     * Toutes les réponses de la joueuse à cette quête, de la plus ancienne à la plus récente.
     *
     * @return list<array{exerciseId: int, theme: string, correct: bool}>
     */
    public function findAnswers(User $user, Quest $quest): array
    {
        return $this->createQueryBuilder('se')
            ->select('e.id AS exerciseId', 'e.theme', 'se.correct')
            ->innerJoin('se.series', 's')
            ->innerJoin('se.exercise', 'e')
            ->andWhere('s.user = :user')
            ->andWhere('s.quest = :quest')
            ->andWhere('se.answer IS NOT NULL')
            ->setParameter('user', $user)
            ->setParameter('quest', $quest)
            ->orderBy('s.id', 'ASC')
            ->addOrderBy('se.position', 'ASC')
            ->getQuery()
            ->getArrayResult();
    }
}
