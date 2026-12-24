<?php

namespace App\Dto;

use App\Entity\Material;

final readonly class MaterialResponse
{
    /**
     * @param array<string, int> $stock
     */
    public function __construct(
        public int $id,
        public string $code,
        public string $type,
        public string $name,
        public string $description,
        public int $price,
        public int $resalePrice,
        public ?string $lockedBy,
        public array $stock,
        public int $extraSpools,
    ) {
    }

    /**
     * @param list<string>       $ownedItemCodes
     * @param array<string, int> $stock
     */
    public static function fromMaterial(Material $material, array $ownedItemCodes, array $stock): self
    {
        return new self(
            $material->getId(),
            $material->getCode(),
            $material->getType()->value,
            $material->getName(),
            $material->getDescription(),
            $material->getPriceWith($ownedItemCodes),
            $material->getResalePriceWith($ownedItemCodes),
            $material->isUnlockedWith($ownedItemCodes) ? null : $material->getRequiredItem()?->getName(),
            $stock,
            $material->getExtraSpools(),
        );
    }
}
