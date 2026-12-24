<?php

namespace App\Service;

use App\Entity\Creation;
use App\Entity\Material;
use App\Entity\Pattern;
use App\Entity\User;
use App\Enum\Color;
use App\Enum\MaterialType;
use App\Exception\MissingButtonColorException;
use App\Exception\PatternLockedException;
use App\Exception\WorkbenchFullException;
use App\Repository\UserItemRepository;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

final readonly class CreationStarter
{
    public function __construct(
        private UserItemRepository $userItems,
        private MaterialStock $stock,
        private EntityManagerInterface $em,
        private Workbench $workbench,
    ) {
    }

    public function start(
        User $user,
        Pattern $pattern,
        Material $fabric,
        Color $color,
        ?Color $accentColor,
        Color $threadColor,
        ?Color $buttonColor,
    ): Creation {
        if (!$pattern->hasButtons()) {
            $buttonColor = null;
        } elseif (null === $buttonColor) {
            throw new MissingButtonColorException();
        }

        return $this->em->wrapInTransaction(function () use ($user, $pattern, $fabric, $color, $accentColor, $threadColor, $buttonColor): Creation {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);

            if (!$pattern->isUnlockedWith($this->userItems->findOwnedItemCodes($user))) {
                throw new PatternLockedException();
            }

            if ($this->workbench->isFullFor($user)) {
                throw new WorkbenchFullException();
            }

            $this->stock->take($user, $fabric, $color, 1);
            if (null !== $accentColor) {
                $this->stock->take($user, $fabric, $accentColor, 1);
            }
            $this->stock->take($user, $this->findMaterial(MaterialType::Thread), $threadColor, $pattern->getSpoolsWith($fabric));
            if (null !== $buttonColor) {
                $this->stock->take($user, $this->findMaterial(MaterialType::Button), $buttonColor, 1);
            }

            $creation = new Creation($user, $pattern, $fabric, $color, $accentColor, $threadColor, $buttonColor);
            $this->em->persist($creation);

            return $creation;
        });
    }

    private function findMaterial(MaterialType $type): Material
    {
        return $this->em->getRepository(Material::class)->findOneBy(['type' => $type])
            ?? throw new \LogicException(sprintf('Il manque « %s » dans la table material.', $type->value));
    }
}
