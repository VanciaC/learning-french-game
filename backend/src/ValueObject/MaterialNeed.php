<?php

namespace App\ValueObject;

use App\Entity\Material;
use App\Enum\Color;

/**
 * Une ligne de la liste de courses : quelle matière, de quelle couleur, et combien.
 */
final readonly class MaterialNeed
{
    public function __construct(
        public Material $material,
        public Color $color,
        public int $quantity,
    ) {
    }

    /** Au prix normal, même avec le rouet : c'est ce que vaut la matière, pas ce qu'on l'a payée. */
    public function getValue(): int
    {
        return $this->material->getPrice() * $this->quantity;
    }
}
