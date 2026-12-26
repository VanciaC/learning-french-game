<?php

namespace App\Repository;

use App\Entity\SavedWord;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<SavedWord>
 */
class SavedWordRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, SavedWord::class);
    }

    /**
     * @return list<SavedWord> le dernier mot gardé en premier
     */
    public function findByUser(User $user): array
    {
        return $this->findBy(['user' => $user], ['id' => 'DESC']);
    }

    public function has(User $user, string $text): bool
    {
        return null !== $this->findOneBy(['user' => $user, 'text' => trim($text)]);
    }
}
