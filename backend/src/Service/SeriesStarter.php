<?php

namespace App\Service;

use App\Entity\Quest;
use App\Entity\Series;
use App\Entity\User;
use App\Exception\NoExerciseException;
use App\Exception\NotEnrolledException;
use App\Exception\PlaceClosedException;
use App\Exception\SeriesInProgressException;
use App\Repository\EnrollmentRepository;
use App\Repository\SeriesRepository;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

final readonly class SeriesStarter
{
    public function __construct(
        private PickerSelector $pickers,
        private SeriesRepository $series,
        private EnrollmentRepository $enrollments,
        private SeriesAllowance $allowance,
        private VillageDay $day,
        private EntityManagerInterface $em,
    ) {
    }

    public function start(User $user, Quest $quest): Series
    {
        return $this->em->wrapInTransaction(function () use ($user, $quest): Series {
            $this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);

            if (null === $this->enrollments->findFor($user, $quest)) {
                throw new NotEnrolledException();
            }

            if (false === $this->series->findLatest($user, $quest)?->isFinished()) {
                throw new SeriesInProgressException();
            }

            if ($this->isClosed($user, $quest)) {
                throw new PlaceClosedException();
            }

            $picks = $this->pickers->select($quest)->pick($user, $quest);
            if ([] === $picks) {
                throw new NoExerciseException();
            }

            $series = new Series($user, $quest);
            foreach ($picks as $pick) {
                $series->add($pick->exercise, $pick->isNew);
            }

            $this->em->persist($series);

            return $series;
        });
    }

    /** Sans série payée, un lieu ferme. La nuit le rouvre pour s'entraîner, mais l'examen n'a qu'une session par jour. */
    private function isClosed(User $user, Quest $quest): bool
    {
        $isTraining = $this->day->isNightFor($user) && !$quest->getActivity()->getPlace()->isExam();

        return !$isTraining && 0 === $this->allowance->countLeft($user, $quest);
    }
}
