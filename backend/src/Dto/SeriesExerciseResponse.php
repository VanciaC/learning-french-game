<?php

namespace App\Dto;

use App\Entity\SeriesExercise;

final readonly class SeriesExerciseResponse
{
    /**
     * @param string[] $choices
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
    ) {
    }

    public static function fromSeriesExercise(SeriesExercise $item): self
    {
        $exercise = $item->getExercise();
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
        );
    }
}
