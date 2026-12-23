<?php

namespace App\Entity;

use App\Repository\UserItemRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: UserItemRepository::class)]
#[ORM\UniqueConstraint(name: 'UNIQ_USER_ITEM', fields: ['user', 'item'])]
class UserItem
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column]
    private \DateTimeImmutable $boughtAt;

    #[ORM\Column(options: ['default' => true])]
    private bool $placed = true;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
        private User $user,
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false)]
        private Item $item,
        #[ORM\Column]
        private int $pricePaid,
    ) {
        $this->boughtAt = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getUser(): User
    {
        return $this->user;
    }

    public function getItem(): Item
    {
        return $this->item;
    }

    public function getPricePaid(): int
    {
        return $this->pricePaid;
    }

    public function getBoughtAt(): \DateTimeImmutable
    {
        return $this->boughtAt;
    }

    public function isPlaced(): bool
    {
        return $this->placed;
    }

    public function place(): void
    {
        $this->placed = true;
    }

    public function store(): void
    {
        $this->placed = false;
    }
}
