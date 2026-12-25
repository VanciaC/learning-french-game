<?php

namespace App\Dto;

use App\Entity\SeriesExercise;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class AnswerRequest
{
    public function __construct(
        public int $exerciseId,
        #[Assert\NotBlank]
        #[Assert\Length(max: SeriesExercise::MAX_LENGTH)]
        public string $answer,
    ) {
    }
}
