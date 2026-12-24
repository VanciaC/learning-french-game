<?php

namespace App\Dto;

use App\Enum\Color;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class RemoveMaterialRequest
{
    public function __construct(
        public Color $color,
        #[Assert\Positive]
        public int $quantity,
    ) {
    }
}
