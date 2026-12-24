<?php

namespace App\Dto;

use App\Enum\Color;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class StartCreationRequest
{
    public function __construct(
        public int $fabricId,
        public Color $color,
        public Color $threadColor,
        #[Assert\NotIdenticalTo(propertyPath: 'color', message: 'Choisis une deuxième couleur différente.')]
        public ?Color $accentColor = null,
        public ?Color $buttonColor = null,
    ) {
    }
}
