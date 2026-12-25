<?php

namespace App\Service;

use App\Entity\Series;
use App\Entity\User;
use App\Exception\UnknownExerciseException;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

/**
 * La joueuse relit la grille, et compte juste une réponse que les indices n'ont pas reconnue.
 */
final readonly class AnswerClaimer
{
    public function __construct(
        private SeriesPricer $pricer,
        private RewardPayer $payer,
        private EntityManagerInterface $em,
    ) {
    }

    public function claim(User $user, Series $series, int $exerciseId): void
    {
        $this->em->wrapInTransaction(function () use ($user, $series, $exerciseId): void {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);

            $item = $series->find($exerciseId) ?? throw new UnknownExerciseException();

            $item->claim();

            // Une série en cours sera payée à la fin, avec cette réponse.
            if (!$series->isFinished()) {
                return;
            }

            $missing = $this->pricer->getPrice($series, $series->getPayRate()) - $series->getCoinsEarned();
            $this->payer->pay($user, $series->getQuest(), $missing);
            $series->raise($missing);
        });
    }
}
