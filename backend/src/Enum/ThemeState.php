<?php

namespace App\Enum;

enum ThemeState: string
{
    case New = 'new';
    case Weak = 'weak';
    case Known = 'known';
}
