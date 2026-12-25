<?php

namespace App\Dto;

use App\Entity\Hero;
use App\Entity\Look;
use App\Enum\Gender;

final readonly class HeroResponse
{
    public function __construct(
        public string $name,
        public Gender $gender,
        public Look $look,
    ) {
    }

    public static function fromHero(Hero $hero): self
    {
        return new self($hero->getName(), $hero->getGender(), $hero->getLook());
    }
}
