<?php

namespace App\Service;

use App\Entity\Creation;
use App\Entity\User;
use App\Exception\PatternLockedException;
use App\Exception\WorkbenchFullException;
use App\Repository\UserItemRepository;
use App\ValueObject\GarmentPlan;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

final readonly class CreationStarter
{
    public function __construct(
        private UserItemRepository $userItems,
        private MaterialStock $stock,
        private GarmentPlanner $planner,
        private EntityManagerInterface $em,
        private Workbench $workbench,
    ) {
    }

    public function start(User $user, GarmentPlan $plan): Creation
    {
        return $this->em->wrapInTransaction(function () use ($user, $plan): Creation {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);

            if (!$plan->pattern->isUnlockedWith($this->userItems->findOwnedItemCodes($user))) {
                throw new PatternLockedException();
            }

            if ($this->workbench->isFullFor($user)) {
                throw new WorkbenchFullException();
            }

            $materialsValue = 0;
            foreach ($this->planner->listNeeds($plan) as $need) {
                $this->stock->take($user, $need->material, $need->color, $need->quantity);
                $materialsValue += $need->getValue();
            }

            $creation = new Creation(
                $user,
                $plan->pattern,
                $plan->fabric,
                $plan->color,
                $plan->accentColor,
                $plan->threadColor,
                $plan->buttonColor,
                $materialsValue,
            );
            $this->em->persist($creation);

            return $creation;
        });
    }
}
