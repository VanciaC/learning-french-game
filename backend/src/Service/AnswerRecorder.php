<?php

namespace App\Service;

use App\Entity\QuestCompletion;
use App\Entity\Series;
use App\Entity\User;
use App\Exception\UnknownExerciseException;
use App\Repository\QuestCompletionRepository;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

final readonly class AnswerRecorder
{
    public function __construct(
        private SeriesPricer $pricer,
        private SeriesAllowance $allowance,
        private RewardPayer $payer,
        private QuestCompletionRepository $completions,
        private VillageRound $round,
        private EntityManagerInterface $em,
    ) {
    }

    public function record(User $user, Series $series, int $exerciseId, string $answer): void
    {
        $this->em->wrapInTransaction(function () use ($user, $series, $exerciseId, $answer): void {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);

            // Doctrine lit les phrases ici, après le verrou : un double clic voit la première réponse.
            $item = $series->find($exerciseId) ?? throw new UnknownExerciseException();
            $item->answer($answer);

            if ($series->isFullyAnswered()) {
                $this->finish($user, $series);
            }
        });
    }

    private function finish(User $user, Series $series): void
    {
        $quest = $series->getQuest();
        $coins = $this->pricer->getPrice($series, $this->allowance->countLeft($user, $quest) > 0);

        $this->payer->pay($user, $quest, $coins);
        $series->finish($coins);

        if (!$this->completions->findOneBy(['user' => $user, 'quest' => $quest])) {
            $this->em->persist(new QuestCompletion($user, $quest, $coins));
        }

        // La tournée se lit dans la base : cette série doit y être.
        $this->em->flush();
        $this->round->endDayIfDone($user, $quest->getActivity()->getCourse());
    }
}
