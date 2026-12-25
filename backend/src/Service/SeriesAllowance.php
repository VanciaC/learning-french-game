<?php

namespace App\Service;

use App\Entity\Quest;
use App\Entity\User;
use App\Enum\PayRate;
use App\Repository\SeriesRepository;

final readonly class SeriesAllowance
{
    public function __construct(
        private SeriesRepository $series,
        private VillageDay $day,
    ) {
    }

    /**
     * Le nombre de séries encore payées aujourd'hui dans ce lieu. Au-delà, le lieu est fermé.
     * La nuit, on s'entraîne sans être payé. Seul l'examen du jour attend encore la joueuse.
     */
    public function countLeft(User $user, Quest $quest): int
    {
        return $this->countLeftByQuest($user, [$quest])[$quest->getId()];
    }

    /**
     * La même chose pour toute la carte, en une seule requête.
     *
     * @param Quest[] $quests
     *
     * @return array<int, int> par identifiant de quête
     */
    public function countLeftByQuest(User $user, array $quests): array
    {
        $isNight = $this->day->isNightFor($user);
        $finished = $this->series->countFinishedSince($user, $this->day->getStart());

        $left = [];
        foreach ($quests as $quest) {
            $place = $quest->getActivity()->getPlace();
            $isPaid = !$isNight || $place->isExam();

            $left[$quest->getId()] = $isPaid ? max(0, $place->getPaidSeriesPerDay() - ($finished[$quest->getId()] ?? 0)) : 0;
        }

        return $left;
    }

    public function getPayRate(User $user, Quest $quest): PayRate
    {
        return $this->findPayRate($quest, $this->countLeft($user, $quest));
    }

    public function findPayRate(Quest $quest, int $seriesLeft): PayRate
    {
        return match ($seriesLeft) {
            0 => PayRate::None,
            $quest->getActivity()->getPlace()->getPaidSeriesPerDay() => PayRate::Full,
            default => PayRate::Half,
        };
    }
}
