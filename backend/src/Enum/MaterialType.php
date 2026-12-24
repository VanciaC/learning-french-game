<?php

namespace App\Enum;

enum MaterialType: string
{
    case Fabric = 'fabric';
    case Thread = 'thread';
    case Button = 'button';

    /**
     * Sans rangement : de quoi coudre un seul vêtement.
     *
     * @param list<string> $ownedItemCodes
     */
    public function getCapacityWith(array $ownedItemCodes): int
    {
        return $this->hasStorageIn($ownedItemCodes) ? $this->getCapacityWithStorage() : $this->getMaxPerGarment();
    }

    /**
     * @param list<string> $ownedItemCodes
     */
    public function hasStorageIn(array $ownedItemCodes): bool
    {
        return in_array($this->getStorageCode(), $ownedItemCodes, true);
    }

    private function getCapacityWithStorage(): int
    {
        return match ($this) {
            self::Fabric => 30,
            self::Thread => 60,
            self::Button => 50,
        };
    }

    private function getMaxPerGarment(): int
    {
        return match ($this) {
            self::Fabric => 2,
            self::Thread => 4,
            self::Button => 5,
        };
    }

    private function getStorageCode(): string
    {
        return match ($this) {
            self::Fabric => 'shelf',
            self::Thread => 'basket',
            self::Button => 'jar',
        };
    }
}
