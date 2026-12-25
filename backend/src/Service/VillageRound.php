<?php

namespace App\Service;

use App\Entity\Course;
use App\Entity\Quest;
use App\Entity\User;
use App\Enum\Place;
use App\Exception\RoundNotFinishedException;
use App\Repository\QuestRepository;
use App\Repository\SeriesRepository;
use Doctrine\ORM\EntityManagerInterface;

/**
 * La tournée du jour : une série finie dans chaque lieu du village. Ensuite, la joueuse peut laisser tomber la nuit.
 */
final readonly class VillageRound
{
    public function __construct(
        private VillageDay $day,
        private SeriesRepository $series,
        private QuestRepository $quests,
        private PickerSelector $pickers,
        private EntityManagerInterface $em,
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

        $finished = $this->series->countFinishedSince($user, $this->day->getStart());

        $waiting = array_filter(
            $this->quests->findByCourse($course),
            fn (Quest $quest) => !isset($finished[$quest->getId()]) && $this->hasWork($user, $quest),
        );

        return array_values(array_map(fn (Quest $quest) => $quest->getActivity()->getPlace(), $waiting));
    }

    /**
     * C'est la joueuse qui décide : la nuit, plus rien n'est payé, et il lui reste peut-être des séries de jour.
     */
    public function endDay(User $user, Course $course): void
    {
        if ([] !== $this->findPlacesLeft($user, $course)) {
            throw new RoundNotFinishedException();
        }

        $user->letNightFall();
        $this->em->flush();
    }

    /** Sans erreur à reprendre, le champ des révisions ne retient personne. */
    private function hasWork(User $user, Quest $quest): bool
    {
        return !$quest->getActivity()->getPlace()->isMadeForReview()
            || [] !== $this->pickers->select($quest)->pick($user, $quest);
    }
}
