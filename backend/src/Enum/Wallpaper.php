<?php

namespace App\Enum;

enum Wallpaper: string
{
    case Cream = 'cream';
    case Sage = 'sage';
    case Pink = 'pink';
    case Sky = 'sky';
    case Lavender = 'lavender';
    case Mustard = 'mustard';
    case Peach = 'peach';
    case Night = 'night';

    /** Les autres s'achètent à la mercerie : leur valeur est aussi le code de l'objet en vente. */
    public function isFree(): bool
    {
        return in_array($this, [self::Cream, self::Sage, self::Pink], true);
    }
}
