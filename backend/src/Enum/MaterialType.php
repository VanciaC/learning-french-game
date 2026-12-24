<?php

namespace App\Enum;

enum MaterialType: string
{
    private const GARMENTS_WITH_STORAGE = 5;

    case Fabric = 'fabric';
    case Thread = 'thread';
    case Button = 'button';

    /**
     * Sans rangement : de quoi coudre un vêtement. Avec : de quoi en coudre cinq.
     *
     * @param list<string> $ownedItemCodes
     */
    public function getCapacityWith(array $ownedItemCodes): int
    {
        $hasStorage = in_array($this->getStorageCode(), $ownedItemCodes, true);

        return $this->getMaxPerGarment() * ($hasStorage ? self::GARMENTS_WITH_STORAGE : 1);
    }

    private function getMaxPerGarment(): int
    {
        return match ($this) {
            self::Fabric => 2,
            self::Thread => 4,
            self::Button => 1,
        };
    }

    private function getStorageCode(): string
    {
        return match ($this) {
            self::Fabric => 'shelf',
            self::Thread, self::Button => 'basket',
        };
    }
}
