<?php

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class AnswerRequest
{
    public function __construct(
        public int $exerciseId,
        #[Assert\NotBlank]
        public string $answer,
    ) {
    }
}
