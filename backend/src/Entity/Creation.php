<?php

namespace App\Entity;

use App\Enum\Color;
use App\Repository\CreationRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: CreationRepository::class)]
class Creation
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column]
    private \DateTimeImmutable $startedAt;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
        private User $user,
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false)]
        private Pattern $pattern,
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false)]
        private Material $fabric,
        #[ORM\Column(length: 20, enumType: Color::class)]
        private Color $color,
        #[ORM\Column(length: 20, nullable: true, enumType: Color::class)]
        private ?Color $accentColor,
        #[ORM\Column(length: 20, enumType: Color::class)]
        private Color $threadColor,
    ) {
        $this->startedAt = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getUser(): User
    {
        return $this->user;
    }

    public function getPattern(): Pattern
    {
        return $this->pattern;
    }

    public function getFabric(): Material
    {
        return $this->fabric;
    }

    public function getColor(): Color
    {
        return $this->color;
    }

    public function getAccentColor(): ?Color
    {
        return $this->accentColor;
    }

    public function getThreadColor(): Color
    {
        return $this->threadColor;
    }

    public function getStartedAt(): \DateTimeImmutable
    {
        return $this->startedAt;
    }
}
