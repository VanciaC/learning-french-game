<?php

namespace App\Entity;

use App\Enum\SewingStep;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\UniqueConstraint(name: 'UNIQ_PATTERN_CODE', fields: ['code'])]
class Pattern
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    /**
     * @param list<SewingStep> $steps
     */
    public function __construct(
        #[ORM\Column(length: 20)]
        private string $code,
        #[ORM\Column(length: 100)]
        private string $name,
        #[ORM\Column]
        private int $spools,
        #[ORM\Column(type: Types::JSON, enumType: SewingStep::class)]
        private array $steps,
        #[ORM\ManyToOne]
        private ?Item $requiredItem = null,
        #[ORM\Column(options: ['default' => 0])]
        private int $buttons = 0,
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

    public function getName(): string
    {
        return $this->name;
    }

    public function getSpools(): int
    {
        return $this->spools;
    }

    /**
     * @return list<SewingStep>
     */
    public function getSteps(): array
    {
        return $this->steps;
    }

    public function hasButtons(): bool
    {
        return $this->buttons > 0;
    }

    public function getButtons(): int
    {
        return $this->buttons;
    }

    public function getRequiredItem(): ?Item
    {
        return $this->requiredItem;
    }

    public function getSpoolsWith(Material $fabric): int
    {
        return $this->spools + $fabric->getExtraSpools();
    }

    /**
     * @param list<string> $ownedItemCodes
     */
    public function isUnlockedWith(array $ownedItemCodes): bool
    {
        return null === $this->requiredItem
            || in_array($this->requiredItem->getCode(), $ownedItemCodes, true);
    }
}
