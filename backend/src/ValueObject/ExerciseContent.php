<?php

namespace App\ValueObject;

final readonly class ExerciseContent
{
    /**
     * @param string[] $distractors
     */
    public function __construct(
        public string $theme,
        public string $sentence,
        public string $answer,
        public array $distractors,
        public string $explanation,
        public string $source,
    ) {
    }
}
