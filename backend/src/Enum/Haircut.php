<?php

namespace App\Enum;

enum Haircut: string
{
    case Bun = 'bun';
    case Long = 'long';
    case Bob = 'bob';
    case Braids = 'braids';
    case Curls = 'curls';
    case Short = 'short';
    case MidLength = 'mid-length';
    case Curly = 'curly';
    case Spiky = 'spiky';
    case Tied = 'tied';

    public function suits(Gender $gender): bool
    {
        $isForWoman = in_array($this, [self::Bun, self::Long, self::Bob, self::Braids, self::Curls], true);

        return $isForWoman === (Gender::Woman === $gender);
    }
}
