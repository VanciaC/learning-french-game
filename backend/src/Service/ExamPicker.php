<?php

namespace App\Service;

use App\Entity\Quest;
use App\Entity\User;
use App\Enum\Place;
use App\Repository\QuestRepository;
use App\ValueObject\PickedExercise;

/**
 * L'examen blanc : les épreuves du DALF, l'une après l'autre, avec les exercices des autres lieux.
 */
final readonly class ExamPicker implements ExercisePicker
{
    /** Six questions par épreuve. La gazette et le moulin se partagent la production écrite, suivie d'un essai entier. */
    private const array QUESTIONS = [
        Place::Radio->value => 6,
        Place::Library->value => 6,
        Place::Gazette->value => 3,
        Place::Mill->value => 3,
        Place::Academy->value => 1,
        Place::Stage->value => 6,
    ];

    public function __construct(
        private BankPicker $bank,
        private QuestRepository $quests,
    ) {
    }

    public function pick(User $user, Quest $quest): array
    {
        $questsByPlace = [];
        foreach ($this->quests->findByCourse($quest->getActivity()->getCourse()) as $candidate) {
            $questsByPlace[$candidate->getActivity()->getPlace()->value] = $candidate;
        }

        $picked = [];
        foreach (self::QUESTIONS as $place => $count) {
            if (isset($questsByPlace[$place])) {
                $picked = [...$picked, ...$this->keepWritten($this->bank->pickForExam($user, $questsByPlace[$place]), $count)];
            }
        }

        return $picked;
    }

    /**
     * Quand un lieu ne donne qu'une partie de sa série, on garde d'abord les questions où l'on rédige.
     *
     * @param list<PickedExercise> $series
     *
     * @return list<PickedExercise>
     */
    private function keepWritten(array $series, int $count): array
    {
        // Le tri de PHP garde l'ordre des égaux, et les clés permettent de remettre les questions dans l'ordre du texte.
        uasort($series, fn (PickedExercise $a, PickedExercise $b) => (null !== $b->exercise->getRubric()) <=> (null !== $a->exercise->getRubric()));
        $kept = array_slice($series, 0, $count, true);
        ksort($kept);

        return array_values($kept);
    }
}
