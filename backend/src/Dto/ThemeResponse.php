<?php

namespace App\Dto;

use App\Enum\Place;
use App\Enum\ThemeState;
use App\ValueObject\ThemeResult;

final readonly class ThemeResponse
{
    private function __construct(
        public Place $place,
        public string $theme,
        public ThemeState $state,
        /** Le pourcentage de bonnes réponses parmi les dernières. */
        public int $rate,
        /** Les réponses qui manquent encore avant de pouvoir juger. */
        public int $answersLeft,
    ) {
    }

    public static function fromResult(Place $place, string $theme, ThemeResult $result): self
    {
        return new self(
            $place,
            $theme,
            $result->getState(),
            (int) floor($result->getRate() * 100),
            max(0, ThemeResult::MIN_ANSWERS - $result->countAnswers()),
        );
    }
}
