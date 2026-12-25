<?php

namespace App\Entity;

use App\Enum\HairColor;
use App\Enum\Haircut;
use App\Enum\Outfit;
use App\Enum\Scarf;
use App\Enum\SkinTone;
use Doctrine\ORM\Mapping as ORM;

/** L'apparence, d'un seul bloc : on ne la retouche pas, on la remplace. Ses colonnes vivent dans la table de Hero. */
#[ORM\Embeddable]
final readonly class Look
{
    public function __construct(
        #[ORM\Column(length: 20)]
        public Haircut $haircut,

        #[ORM\Column(length: 20)]
        public HairColor $hairColor,

        #[ORM\Column(length: 20)]
        public SkinTone $skin,

        #[ORM\Column(length: 20)]
        public Outfit $outfit,

        #[ORM\Column(length: 20, nullable: true)]
        public ?Scarf $scarf = null,

        #[ORM\Column(options: ['default' => false])]
        public bool $glasses = false,
    ) {
    }
}
