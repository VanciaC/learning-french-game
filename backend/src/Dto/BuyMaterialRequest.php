<?php

namespace App\Dto;

use App\Enum\Color;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class BuyMaterialRequest
{
    public function __construct(
        public Color $color,
        #[Assert\Range(min: 1, max: 20)]
        public int $quantity,
    ) {
    }
}
