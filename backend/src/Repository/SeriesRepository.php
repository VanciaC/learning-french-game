<?php

namespace App\Repository;

use App\Entity\Quest;
use App\Entity\Series;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Series>
 */
class SeriesRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Series::class);
    }

    public function findLatest(User $user, Quest $quest): ?Series
    {
        return $this->findOneBy(['user' => $user, 'quest' => $quest], ['id' => 'DESC']);
    }

    /**
     * Une révision est une série où au moins une phrase avait déjà été vue.
     */
    public function countPaidReviewsSince(User $user, Quest $quest, \DateTimeImmutable $since): int
    {
        // La base garde les dates sans fuseau, dans celui de PHP : on convertit avant de comparer.
        $since = $since->setTimezone(new \DateTimeZone(date_default_timezone_get()));

        return (int) $this->createQueryBuilder('s')
            ->select('COUNT(DISTINCT s.id)')
            ->innerJoin('s.exercises', 'se')
            ->andWhere('s.user = :user')
            ->andWhere('s.quest = :quest')
            ->andWhere('s.finishedAt >= :since')
            ->andWhere('s.coinsEarned > 0')
            ->andWhere('se.isNew = false')
            ->setParameter('user', $user)
            ->setParameter('quest', $quest)
            ->setParameter('since', $since)
            ->getQuery()
            ->getSingleScalarResult();
    }
}
