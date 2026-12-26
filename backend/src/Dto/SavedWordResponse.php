<?php

namespace App\Dto;

use App\Entity\SavedWord;
use App\Enum\Place;

final readonly class SavedWordResponse
{
    private function __construct(
        public int $id,
        public string $text,
        public string $definition,
        public ?string $nature,
        public ?string $context,
        public ?Place $place,
        public bool $known,
        public \DateTimeImmutable $savedAt,
    ) {
    }

    public static function fromWord(SavedWord $word): self
    {
        return new self(
            $word->getId() ?? throw new \LogicException('Ce mot n’est pas encore enregistré'),
            $word->getText(),
            $word->getDefinition(),
            $word->getNature(),
            $word->getContext(),
            $word->getPlace(),
            $word->isKnown(),
            $word->getSavedAt(),
        );
    }
}
