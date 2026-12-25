<?php

namespace App\Service;

use App\Entity\Creation;
use App\Entity\User;
use App\Exception\CreationAlreadyFinishedException;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

/**
 * Jette un vêtement commencé. Le tissu est coupé et le fil est cousu : ses matières sont perdues.
 */
final readonly class CreationAbandoner
{
    public function __construct(private EntityManagerInterface $em)
    {
    }

    public function abandon(User $user, Creation $creation): void
    {
        $this->em->wrapInTransaction(function () use ($user, $creation): void {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);
            $this->em->refresh($creation);

            if ($creation->isFinished()) {
                throw new CreationAlreadyFinishedException();
            }

            $this->em->remove($creation);
        });
    }
}
