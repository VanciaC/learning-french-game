<?php

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final class NewPasswordRequest
{
    public function __construct(
        #[Assert\NotBlank]
        public readonly string $token = '',

        #[Assert\NotBlank]
        #[Assert\Length(min: 8)]
        public readonly string $password = '',
    ) {
    }
}
