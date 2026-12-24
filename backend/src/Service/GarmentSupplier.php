<?php

namespace App\Service;

use App\Entity\User;
use App\Repository\UserMaterialRepository;
use App\ValueObject\GarmentPlan;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

/**
 * Achète d'un coup tout ce qui manque pour un vêtement, ou rien du tout.
 */
final readonly class GarmentSupplier
{
    public function __construct(
        private GarmentPlanner $planner,
        private UserMaterialRepository $userMaterials,
        private MaterialPurchaser $purchaser,
        private EntityManagerInterface $em,
    ) {
    }

    public function buyMissing(User $user, GarmentPlan $plan): void
    {
        $this->em->wrapInTransaction(function () use ($user, $plan): void {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);

            foreach ($this->planner->listNeeds($plan) as $need) {
                $missing = $need->quantity - $this->userMaterials->countOwned($user, $need->material, $need->color);

                if ($missing > 0) {
                    $this->purchaser->buy($user, $need->material, $need->color, $missing);
                }
            }
        });
    }
}
