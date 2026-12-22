<?php

namespace App\Enum;

enum Difficulty: int
{
    case Review = 1;
    case Practice = 2;
    case Exam = 3;
}
