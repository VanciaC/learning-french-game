<?php

namespace App\Dto;

use App\Enum\Place;

final readonly class DayResponse
{
    /**
     * @param list<Place> $placesLeft
     */
    public function __construct(
        public bool $isNight,
        public array $placesLeft,
    ) {
    }
}
