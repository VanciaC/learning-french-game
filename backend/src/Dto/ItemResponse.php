<?php

namespace App\Dto;

use App\Entity\Item;

final readonly class ItemResponse
{
    public function __construct(
        public int $id,
        public string $code,
        public string $name,
        public string $effect,
        public string $description,
        public int $price,
        public bool $owned,
    ) {
    }

    public static function fromItem(Item $item, bool $owned): self
    {
        return new self(
            $item->getId(),
            $item->getCode(),
            $item->getName(),
            $item->getEffect(),
            $item->getDescription(),
            $item->getPrice(),
            $owned,
        );
    }
}
