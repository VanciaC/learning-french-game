<?php

namespace App\Service;

use App\Entity\User;
use App\Enum\Wallpaper;
use App\Exception\WallpaperNotOwnedException;
use App\Repository\UserItemRepository;
use Doctrine\ORM\EntityManagerInterface;

final readonly class WallpaperChanger
{
    public function __construct(
        private UserItemRepository $userItems,
        private EntityManagerInterface $em,
    ) {
    }

    public function change(User $user, Wallpaper $wallpaper): void
    {
        if (!$wallpaper->isFree() && !in_array($wallpaper->value, $this->userItems->findOwnedItemCodes($user), true)) {
            throw new WallpaperNotOwnedException();
        }

        $user->changeWallpaper($wallpaper);
        $this->em->flush();
    }
}
