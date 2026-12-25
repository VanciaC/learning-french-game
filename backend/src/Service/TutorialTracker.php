<?php

namespace App\Service;

use App\Dto\TutorialResponse;
use App\Entity\Creation;
use App\Entity\User;
use App\Enum\MaterialType;
use App\Repository\CreationRepository;
use App\Repository\SeriesRepository;
use App\Repository\UserMaterialRepository;

/**
 * Le tutoriel n'enregistre rien : chaque étape se lit dans ce que la joueuse a déjà fait.
 */
final readonly class TutorialTracker
{
    public function __construct(
        private SeriesRepository $series,
        private UserMaterialRepository $materials,
        private CreationRepository $creations,
    ) {
    }

    public function track(User $user): TutorialResponse
    {
        $creations = $this->creations->findBy(['user' => $user]);

        return new TutorialResponse(
            learn: $this->series->hasFinishedOne($user),
            // Commencer un vêtement vide le stock : l'étape reste faite quand même.
            supply: [] !== $creations || $this->hasFabricAndThread($user),
            sew: array_any($creations, fn (Creation $creation) => $creation->isFinished()),
            sell: array_any($creations, fn (Creation $creation) => null !== $creation->getSoldPrice()),
        );
    }

    private function hasFabricAndThread(User $user): bool
    {
        return $this->materials->countStored($user, MaterialType::Fabric) > 0
            && $this->materials->countStored($user, MaterialType::Thread) > 0;
    }
}
