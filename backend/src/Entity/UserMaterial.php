<?php

namespace App\Entity;

use App\Enum\Color;
use App\Exception\NotEnoughMaterialException;
use App\Repository\UserMaterialRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: UserMaterialRepository::class)]
#[ORM\UniqueConstraint(name: 'UNIQ_USER_MATERIAL_COLOR', fields: ['user', 'material', 'color'])]
class UserMaterial
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column]
    private int $quantity = 0;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
        private User $user,
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false)]
        private Material $material,
        #[ORM\Column(length: 20, enumType: Color::class)]
        private Color $color,
    ) {
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getUser(): User
    {
        return $this->user;
    }

    public function getMaterial(): Material
    {
        return $this->material;
    }

    public function getColor(): Color
    {
        return $this->color;
    }

    public function getQuantity(): int
    {
        return $this->quantity;
    }

    public function add(int $quantity): void
    {
        if ($quantity < 1) {
            throw new \InvalidArgumentException('On ajoute au moins une unité.');
        }

        $this->quantity += $quantity;
    }

    public function take(int $quantity): void
    {
        if ($quantity < 1) {
            throw new \InvalidArgumentException('On prend au moins une unité.');
        }

        if ($quantity > $this->quantity) {
            throw new NotEnoughMaterialException();
        }

        $this->quantity -= $quantity;
    }
}
