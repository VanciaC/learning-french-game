<?php

namespace App\Dto;

use App\Entity\SeriesExercise;

final readonly class SeriesExerciseResponse
{
    /**
     * @param string[]                                     $choices
     * @param list<array{label: string, found: bool}>|null $ideas
     */
    public function __construct(
        public int $id,
        public string $theme,
        public string $sentence,
        public array $choices,
        public bool $isNew,
        public ?string $answer,
        public ?bool $correct,
        public ?string $solution,
        public ?string $explanation,
        public ?string $source,
        public string $place,
        public ?DocumentResponse $document,
        /** Le nombre d'idées à donner dans une réponse rédigée. Vide quand il suffit de choisir. */
        public ?int $ideasNeeded,
        /** La longueur demandée, pour un essai. */
        public ?int $minWords,
        /** La grille du correcteur, une fois la réponse donnée. */
        public ?array $ideas,
    ) {
    }

    public static function fromSeriesExercise(SeriesExercise $item): self
    {
        $exercise = $item->getExercise();
        $document = $exercise->getDocument();
        $answered = $item->isAnswered();

        return new self(
            $exercise->getId(),
            $exercise->getTheme(),
            $exercise->getSentence(),
            $exercise->getChoices(),
            $item->isNew(),
            $item->getAnswer(),
            $item->isCorrect(),
            $answered ? $exercise->getAnswer() : null,
            $answered ? $exercise->getExplanation() : null,
            $answered ? $exercise->getSource() : null,
            $exercise->getQuest()->getActivity()->getPlace()->value,
            $document ? DocumentResponse::fromDocument($document) : null,
            $exercise->getRubric()?->needed,
            $exercise->getRubric()?->minWords,
            $answered ? self::describeIdeas($item) : null,
        );
    }

    /**
     * @return list<array{label: string, found: bool}>|null
     */
    private static function describeIdeas(SeriesExercise $item): ?array
    {
        $found = $item->getExercise()->getRubric()?->findIdeas($item->getAnswer());

        return $found
            ? array_map(fn (string $label, bool $isFound) => ['label' => $label, 'found' => $isFound], array_keys($found), $found)
            : null;
    }
}
