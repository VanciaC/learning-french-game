<?php

namespace App\Service;

use App\Entity\Quest;
use App\Entity\User;
use App\Repository\SeriesRepository;

final readonly class SeriesAllowance
{
    private const int PAID_SERIES_PER_DAY = 3;

    public function __construct(
        private SeriesRepository $series,
        private VillageDay $day,
    ) {
    }

    /**
     * Le nombre de séries encore payées aujourd'hui dans ce lieu. Au-delà, le lieu est fermé.
     * La nuit, plus aucun lieu ne paie : on s'entraîne.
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
            $left[$quest->getId()] = $isNight
                ? 0
                : max(0, self::PAID_SERIES_PER_DAY - ($finished[$quest->getId()] ?? 0));
        }

        return $left;
    }
}
