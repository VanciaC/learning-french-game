<?php

namespace App\Dto;

use App\Entity\SavedWord;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class UpdateWordRequest
{
    public function __construct(
        #[Assert\Length(max: SavedWord::DEFINITION_MAX_LENGTH)]
        public string $definition,
        public bool $known,
    ) {
    }
}
