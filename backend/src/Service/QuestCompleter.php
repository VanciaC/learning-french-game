<?php

namespace App\Service;

use App\Entity\Quest;
use App\Entity\QuestCompletion;
use App\Entity\User;
use App\Exception\QuestAlreadyCompletedException;
use App\Exception\QuestHasExercisesException;
use App\Repository\ExerciseRepository;
use App\Repository\QuestCompletionRepository;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

final readonly class QuestCompleter
{
    public function __construct(
        private QuestCompletionRepository $completions,
        private ExerciseRepository $exercises,
        private RewardPayer $payer,
        private EntityManagerInterface $em,
    ) {
    }

    public function complete(User $user, Quest $quest): QuestCompletion
    {
        if ($this->exercises->count(['quest' => $quest]) > 0) {
            throw new QuestHasExercisesException();
        }

        return $this->em->wrapInTransaction(function () use ($user, $quest): QuestCompletion {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);

            if ($this->completions->findOneBy(['user' => $user, 'quest' => $quest])) {
                throw new QuestAlreadyCompletedException();
            }

            $reward = $quest->getRewardCoins();
            $this->payer->pay($user, $quest, $reward);

            $completion = new QuestCompletion($user, $quest, $reward);
            $this->em->persist($completion);

            return $completion;
        });
    }
}
