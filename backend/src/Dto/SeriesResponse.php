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
    ) {
    }

    public static function fromSeries(Series $series): self
    {
        return new self(
            $series->getId(),
            $series->isFinished(),
            $series->getCoinsEarned(),
            array_map(SeriesExerciseResponse::fromSeriesExercise(...), $series->getExercises()),
        );
    }
}
