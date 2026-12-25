<?php

namespace App\Dto;

/**
 * Les étapes du tutoriel, dans l'ordre : apprendre, s'équiper, coudre, vendre.
 */
final readonly class TutorialResponse
{
    public function __construct(
        public bool $learn,
        public bool $supply,
        public bool $sew,
        public bool $sell,
    ) {
    }
}
