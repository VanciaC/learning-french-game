<?php

namespace App\Service;

use App\Entity\Enrollment;
use App\Entity\Quest;
use App\Entity\QuestCompletion;
use App\Entity\User;
use App\Exception\NotEnrolledException;
use App\Exception\QuestAlreadyCompletedException;
use App\Repository\QuestCompletionRepository;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

final readonly class QuestCompleter
{
    public function __construct(
        private QuestCompletionRepository $completions,
        private EntityManagerInterface $em,
    ) {
    }

    public function complete(User $user, Quest $quest): QuestCompletion
    {
        return $this->em->wrapInTransaction(function () use ($user, $quest): QuestCompletion {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);

            if ($this->completions->findOneBy(['user' => $user, 'quest' => $quest])) {
                throw new QuestAlreadyCompletedException();
            }

            $enrollment = $this->em->getRepository(Enrollment::class)->findOneBy([
                'user' => $user,
                'course' => $quest->getActivity()->getCourse(),
            ]) ?? throw new NotEnrolledException();

            $reward = $quest->getRewardCoins();
            $user->earnCoins($reward);
            $enrollment->addEarnings($reward);

            $completion = new QuestCompletion($user, $quest, $reward);
            $this->em->persist($completion);

            return $completion;
        });
    }
}
