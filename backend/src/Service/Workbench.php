<?php

namespace App\Service;

use App\Entity\Creation;
use App\Entity\User;
use App\Enum\MaterialType;
use App\Repository\CreationRepository;
use App\Repository\UserItemRepository;

/**
 * L'établi : la place pour les vêtements commencés et pas encore finis.
 */
final readonly class Workbench
{
    /** Le bocal à boutons n'est pas demandé : seuls le tissu et le fil prennent de la place. */
    private const NEEDED_STORAGES = [MaterialType::Fabric, MaterialType::Thread];
    private const GARMENTS_WITHOUT_STORAGE = 1;
    private const GARMENTS_WITH_STORAGE = 5;

    public function __construct(
        private UserItemRepository $userItems,
        private CreationRepository $creations,
    ) {
    }

    /**
     * Il faut les deux rangements, l'étagère et le panier, pour garder cinq vêtements en cours.
     */
    public function getCapacityFor(User $user): int
    {
        $ownedItemCodes = $this->userItems->findOwnedItemCodes($user);

        foreach (self::NEEDED_STORAGES as $type) {
            if (!$type->hasStorageIn($ownedItemCodes)) {
                return self::GARMENTS_WITHOUT_STORAGE;
            }
        }

        return self::GARMENTS_WITH_STORAGE;
    }

    public function isFullFor(User $user): bool
    {
        $unfinished = array_filter(
            $this->creations->findUnsoldByUser($user),
            fn (Creation $creation) => !$creation->isFinished(),
        );

        return count($unfinished) >= $this->getCapacityFor($user);
    }
}
