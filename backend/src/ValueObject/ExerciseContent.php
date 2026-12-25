<?php

namespace App\ValueObject;

use App\Entity\Document;

final readonly class ExerciseContent
{
    /**
     * @param string[] $distractors vide pour une question à réponse rédigée
     */
    public function __construct(
        public string $theme,
        public string $sentence,
        public string $answer,
        public array $distractors,
        public string $explanation,
        public string $source,
        public ?Document $document = null,
        public ?Rubric $rubric = null,
    ) {
    }
}
