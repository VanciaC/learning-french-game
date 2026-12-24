<?php

namespace App\Entity;

use App\Enum\MaterialType;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\UniqueConstraint(name: 'UNIQ_MATERIAL_CODE', fields: ['code'])]
class Material
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    public function __construct(
        #[ORM\Column(length: 20)]
        private string $code,
        #[ORM\Column(length: 20, enumType: MaterialType::class)]
        private MaterialType $type,
        #[ORM\Column(length: 100)]
        private string $name,
        #[ORM\Column(length: 255)]
        private string $description,
        #[ORM\Column]
        private int $price,
        #[ORM\ManyToOne]
        private ?Item $requiredItem = null,
        #[ORM\ManyToOne]
        private ?Item $halfPriceItem = null,
        #[ORM\Column(options: ['default' => 0])]
        private int $extraSpools = 0,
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

    public function getType(): MaterialType
    {
        return $this->type;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function getDescription(): string
    {
        return $this->description;
    }

    public function getPrice(): int
    {
        return $this->price;
    }

    public function getExtraSpools(): int
    {
        return $this->extraSpools;
    }

    public function getRequiredItem(): ?Item
    {
        return $this->requiredItem;
    }

    /**
     * @param list<string> $ownedItemCodes
     */
    public function isUnlockedWith(array $ownedItemCodes): bool
    {
        return null === $this->requiredItem
            || in_array($this->requiredItem->getCode(), $ownedItemCodes, true);
    }

    /**
     * @param list<string> $ownedItemCodes
     */
    public function getPriceWith(array $ownedItemCodes): int
    {
        $isHalfPrice = null !== $this->halfPriceItem
            && in_array($this->halfPriceItem->getCode(), $ownedItemCodes, true);

        return $isHalfPrice ? intdiv($this->price, 2) : $this->price;
    }

    /**
     * La moitié du prix d'achat du moment : revendre ne rapporte jamais plus que ce qu'on a payé.
     *
     * @param list<string> $ownedItemCodes
     */
    public function getResalePriceWith(array $ownedItemCodes): int
    {
        return intdiv($this->getPriceWith($ownedItemCodes), 2);
    }
}
