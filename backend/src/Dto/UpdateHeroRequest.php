<?php

namespace App\Dto;

use App\Entity\Hero;
use App\Entity\Look;
use Symfony\Component\Validator\Constraints as Assert;

/** Pas de genre ici : il ne change plus. */
final readonly class UpdateHeroRequest
{
    public function __construct(
        #[Assert\NotBlank(normalizer: 'trim')]
        #[Assert\Length(max: Hero::NAME_MAX_LENGTH, normalizer: 'trim')]
        // Des lettres, des chiffres, et de quoi écrire « Marie-Lou » ou « N’Golo » : ce prénom s'affiche partout.
        #[Assert\Regex('/^[\p{L}\p{M}\p{N}\'’ -]*$/u')]
        public string $name,
        public Look $look,
    ) {
    }
}
