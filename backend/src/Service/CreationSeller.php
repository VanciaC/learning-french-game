<?php

namespace App\Service;

use App\Entity\Creation;
use App\Entity\User;
use App\Exception\CreationNotFinishedException;
use App\Exception\NoClientException;
use App\Repository\UserItemRepository;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

final readonly class CreationSeller
{
    public function __construct(
        private GarmentPricer $pricer,
        private Clientele $clientele,
        private UserItemRepository $userItems,
        private EntityManagerInterface $em,
    ) {
    }

    public function sell(User $user, Creation $creation): void
    {
        $this->em->wrapInTransaction(function () use ($user, $creation): void {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);
            $this->em->refresh($creation);

            $price = $this->pricer->getPrice($creation, $this->userItems->findOwnedItemCodes($user))
                ?? throw new CreationNotFinishedException();

            if (0 === $this->clientele->countWaitingFor($user)) {
                throw new NoClientException();
            }

            $creation->sell($price);
            $user->earnCoins($price);
        });
    }
}
