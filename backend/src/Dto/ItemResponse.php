<?php

namespace App\Dto;

use App\Entity\Item;
use App\Entity\UserItem;

final readonly class ItemResponse
{
    public function __construct(
        public int $id,
        public string $code,
        public string $category,
        public string $name,
        public string $effect,
        public string $description,
        public int $price,
        public bool $owned,
        public bool $placed,
    ) {
    }

    public static function fromItem(Item $item, ?UserItem $userItem): self
    {
        return new self(
            $item->getId(),
            $item->getCode(),
            $item->getCategory()->value,
            $item->getName(),
            $item->getEffect(),
            $item->getDescription(),
            $item->getPrice(),
            null !== $userItem,
            $userItem?->isPlaced() ?? false,
        );
    }
}
