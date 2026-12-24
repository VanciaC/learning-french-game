<?php

namespace App\Dto;

use App\Enum\SewingStep;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class CompleteStepRequest
{
    public function __construct(
        public SewingStep $step,
        #[Assert\Range(min: 0, max: 100)]
        public int $score,
    ) {
    }
}
