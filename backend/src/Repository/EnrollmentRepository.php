<?php

namespace App\Repository;

use App\Entity\Enrollment;
use App\Entity\Quest;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Enrollment>
 */
class EnrollmentRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Enrollment::class);
    }

    public function findFor(User $user, Quest $quest): ?Enrollment
    {
        return $this->findOneBy(['user' => $user, 'course' => $quest->getActivity()->getCourse()]);
    }

    /**
     * Tout ce que la joueuse a gagné en étudiant, même si elle l'a déjà dépensé.
     */
    public function sumEarnedBy(User $user): int
    {
        return (int) $this->createQueryBuilder('e')
            ->select('SUM(e.totalEarned)')
            ->andWhere('e.user = :user')
            ->setParameter('user', $user)
            ->getQuery()
            ->getSingleScalarResult();
    }
}
