<?php

namespace App\Entity;

use App\Enum\ItemCategory;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\UniqueConstraint(name: 'UNIQ_ITEM_CODE', fields: ['code'])]
class Item
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    public function __construct(
        #[ORM\Column(length: 20)]
        private string $code,
        #[ORM\Column(length: 20, enumType: ItemCategory::class, options: ['default' => 'tool'])]
        private ItemCategory $category,
        #[ORM\Column(length: 100)]
        private string $name,
        #[ORM\Column(length: 100)]
        private string $effect,
        #[ORM\Column(length: 255)]
        private string $description,
        #[ORM\Column]
        private int $price,
    ) {
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getCode(): string
    {
        return $this->code;
    }

    public function getCategory(): ItemCategory
    {
        return $this->category;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function getEffect(): string
    {
        return $this->effect;
    }

    public function getDescription(): string
    {
        return $this->description;
    }

    public function getPrice(): int
    {
        return $this->price;
    }
}
