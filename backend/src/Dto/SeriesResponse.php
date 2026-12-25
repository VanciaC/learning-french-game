<?php

namespace App\Dto;

use App\Entity\Series;

final readonly class SeriesResponse
{
    /**
     * @param SeriesExerciseResponse[] $exercises
     */
    public function __construct(
        public int $id,
        public bool $finished,
        public ?int $coinsEarned,
        public array $exercises,
        public ?DocumentResponse $document,
    ) {
    }

    public static function fromSeries(Series $series): self
    {
        // Toutes les questions d'une série portent sur le même texte.
        $document = $series->getExercises()[0]->getExercise()->getDocument();

        return new self(
            $series->getId(),
            $series->isFinished(),
            $series->getCoinsEarned(),
            array_map(SeriesExerciseResponse::fromSeriesExercise(...), $series->getExercises()),
            $document ? DocumentResponse::fromDocument($document) : null,
        );
    }
}
