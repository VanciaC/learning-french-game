<?php

namespace App\Dto;

use App\Entity\SavedWord;
use App\Enum\Place;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class SaveWordRequest
{
    public function __construct(
        #[Assert\NotBlank(normalizer: 'trim')]
        #[Assert\Length(max: SavedWord::TEXT_MAX_LENGTH)]
        public string $text,
        // Peut être vide : la joueuse garde le mot tout de suite, et écrira sa définition plus tard.
        #[Assert\Length(max: SavedWord::DEFINITION_MAX_LENGTH)]
        public string $definition = '',
        #[Assert\Length(max: SavedWord::NATURE_MAX_LENGTH)]
        public ?string $nature = null,
        #[Assert\Length(max: SavedWord::CONTEXT_MAX_LENGTH)]
        public ?string $context = null,
        public ?Place $place = null,
    ) {
    }
}
