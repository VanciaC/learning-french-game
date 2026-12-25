<?php

namespace App\Service;

use App\Entity\Quest;
use App\Entity\User;
use App\Enum\PayRate;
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
        if ($this->day->isNightFor($user)) {
            return array_fill_keys(array_map(fn (Quest $quest) => $quest->getId(), $quests), 0);
        }

        $finished = $this->series->countFinishedSince($user, $this->day->getStart());

        $left = [];
        foreach ($quests as $quest) {
            $left[$quest->getId()] = max(0, self::PAID_SERIES_PER_DAY - ($finished[$quest->getId()] ?? 0));
        }

        return $left;
    }

    public function getPayRate(User $user, Quest $quest): PayRate
    {
        return $this->findPayRate($this->countLeft($user, $quest));
    }

    public function findPayRate(int $seriesLeft): PayRate
    {
        return match ($seriesLeft) {
            0 => PayRate::None,
            self::PAID_SERIES_PER_DAY => PayRate::Full,
            default => PayRate::Half,
        };
    }
}
