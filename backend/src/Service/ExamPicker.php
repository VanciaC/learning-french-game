<?php

namespace App\Service;

use App\Entity\Quest;
use App\Entity\User;
use App\Enum\Place;
use App\Repository\QuestRepository;

/**
 * L'examen blanc : les épreuves du DALF, l'une après l'autre, avec les exercices des autres lieux.
 */
final readonly class ExamPicker implements ExercisePicker
{
    /** Six questions par épreuve. La gazette et le moulin se partagent la production écrite. */
    private const array QUESTIONS = [
        Place::Radio->value => 6,
        Place::Library->value => 6,
        Place::Gazette->value => 3,
        Place::Mill->value => 3,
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
                // Les dernières questions d'une série sont les plus proches de l'examen : on y rédige.
                $picked = [...$picked, ...array_slice($this->bank->pickForExam($user, $questsByPlace[$place]), -$count)];
            }
        }

        return $picked;
    }
}
