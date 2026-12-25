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
        private VillageRound $round,
        private EntityManagerInterface $em,
    ) {
    }

    public function claim(User $user, Series $series, int $exerciseId): void
    {
        $this->em->wrapInTransaction(function () use ($user, $series, $exerciseId): void {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);

            $item = $series->find($exerciseId) ?? throw new UnknownExerciseException();

            // Une série payée l'a été à son prix de jour. De nuit, elle a rapporté zéro, et ça ne change pas.
            $wasPaid = $series->isFinished() && $series->getCoinsEarned() === $this->pricer->getPrice($series, true);

            $item->claim();

            if ($wasPaid) {
                $missing = $this->pricer->getPrice($series, true) - $series->getCoinsEarned();
                $this->payer->pay($user, $series->getQuest(), $missing);
                $series->raise($missing);
            }

            // La dernière erreur à reprendre au champ vient peut-être de disparaître.
            $this->em->flush();
            $this->round->endDayIfDone($user, $series->getQuest()->getActivity()->getCourse());
        });
    }
}
