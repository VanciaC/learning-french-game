<?php

namespace App\Entity;

use App\Enum\Gender;
use App\Exception\HaircutMismatchException;
use Doctrine\ORM\Mapping as ORM;

/** Le personnage du compte. Pas de méthode pour changer son genre : il se choisit une seule fois. */
#[ORM\Entity]
class Hero
{
    public const int NAME_MAX_LENGTH = 20;

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: self::NAME_MAX_LENGTH)]
    private string $name;

    #[ORM\Column(length: 10)]
    private Gender $gender;

    #[ORM\Embedded(columnPrefix: false)]
    private Look $look;

    public function __construct(string $name, Gender $gender, Look $look)
    {
        $this->gender = $gender;
        $this->rename($name);
        $this->changeLook($look);
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function rename(string $name): void
    {
        $this->name = trim($name);
    }

    public function getGender(): Gender
    {
        return $this->gender;
    }

    public function getLook(): Look
    {
        return $this->look;
    }

    public function changeLook(Look $look): void
    {
        if (!$look->haircut->suits($this->gender)) {
            throw new HaircutMismatchException();
        }

        $this->look = $look;
    }
}
