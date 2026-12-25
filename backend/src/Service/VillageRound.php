<?php

namespace App\Service;

use App\Entity\Course;
use App\Entity\Quest;
use App\Entity\User;
use App\Enum\Place;
use App\Repository\QuestRepository;

/**
 * La tournée du jour : passer dans tous les lieux du village. Quand elle est finie, la nuit tombe.
 */
final readonly class VillageRound
{
    public function __construct(
        private VillageDay $day,
        private SeriesAllowance $allowance,
        private QuestRepository $quests,
        private PickerSelector $pickers,
    ) {
    }

    /**
     * @return list<Place> les lieux qui attendent encore la joueuse avant la nuit
     */
    public function findPlacesLeft(User $user, Course $course): array
    {
        if ($this->day->isNightFor($user)) {
            return [];
        }

        $quests = $this->quests->findByCourse($course);
        $seriesLeft = $this->allowance->countLeftByQuest($user, $quests);

        $waiting = array_filter(
            $quests,
            fn (Quest $quest) => $seriesLeft[$quest->getId()] > 0 && $this->hasWork($user, $quest),
        );

        return array_values(array_map(fn (Quest $quest) => $quest->getActivity()->getPlace(), $waiting));
    }

    /**
     * À appeler après chaque série finie. La nuit tombée reste tombée : une erreur faite pendant
     * l'entraînement ne fait pas revenir le jour.
     */
    public function endDayIfDone(User $user, Course $course): void
    {
        if (!$this->day->isNightFor($user) && [] === $this->findPlacesLeft($user, $course)) {
            $user->letNightFall();
        }
    }

    /** Sans erreur à reprendre, le champ des révisions ne retient personne. */
    private function hasWork(User $user, Quest $quest): bool
    {
        return !$quest->getActivity()->getPlace()->isMadeForReview()
            || [] !== $this->pickers->select($quest)->pick($user, $quest);
    }
}
