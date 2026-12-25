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

    public function hasFinishedOne(User $user): bool
    {
        return null !== $this->createQueryBuilder('s')
            ->select('s.id')
            ->andWhere('s.user = :user')
            ->andWhere('s.finishedAt IS NOT NULL')
            ->setParameter('user', $user)
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();
    }

    /**
     * @return array<int, int> nombre de séries finies, par identifiant de quête
     */
    public function countFinishedSince(User $user, \DateTimeImmutable $since): array
    {
        // La base garde les dates sans fuseau, dans celui de PHP : on convertit avant de comparer.
        $since = $since->setTimezone(new \DateTimeZone(date_default_timezone_get()));

        $rows = $this->createQueryBuilder('s')
            ->select('IDENTITY(s.quest) AS quest', 'COUNT(s.id) AS total')
            ->andWhere('s.user = :user')
            ->andWhere('s.finishedAt >= :since')
            ->groupBy('s.quest')
            ->setParameter('user', $user)
            ->setParameter('since', $since)
            ->getQuery()
            ->getArrayResult();

        return array_map(intval(...), array_column($rows, 'total', 'quest'));
    }
}
