<?php

namespace App\Service;

use App\Entity\Creation;
use App\Entity\User;
use App\Exception\CreationAlreadyFinishedException;
use App\ValueObject\GarmentPlan;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

/**
 * Défait un vêtement commencé : tout ce qu'il a coûté revient dans la réserve.
 */
final readonly class CreationAbandoner
{
    public function __construct(
        private GarmentPlanner $planner,
        private MaterialStock $stock,
        private EntityManagerInterface $em,
    ) {
    }

    public function abandon(User $user, Creation $creation): void
    {
        $this->em->wrapInTransaction(function () use ($user, $creation): void {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);
            $this->em->refresh($creation);

            if ($creation->isFinished()) {
                throw new CreationAlreadyFinishedException();
            }

            foreach ($this->planner->listNeeds(GarmentPlan::fromCreation($creation)) as $need) {
                // La réserve peut déborder un peu : on ne perd jamais une matière déjà payée.
                $this->stock->add($user, $need->material, $need->color, $need->quantity);
            }

            $this->em->remove($creation);
        });
    }
}
