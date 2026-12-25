<?php

namespace App\Dto;

use App\Entity\Hero;
use App\Entity\Look;
use App\Enum\Gender;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class CreateHeroRequest
{
    public function __construct(
        #[Assert\NotBlank(normalizer: 'trim')]
        #[Assert\Length(max: Hero::NAME_MAX_LENGTH, normalizer: 'trim')]
        // Des lettres, des chiffres, et de quoi écrire « Marie-Lou » ou « N’Golo » : ce prénom s'affiche partout.
        #[Assert\Regex('/^[\p{L}\p{M}\p{N}\'’ -]*$/u')]
        public string $name,
        public Gender $gender,
        public Look $look,
    ) {
    }
}
