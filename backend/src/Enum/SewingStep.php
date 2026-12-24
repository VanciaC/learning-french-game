<?php

namespace App\Enum;

enum SewingStep: string
{
    case Cutting = 'cutting';
    case Stitching = 'stitching';
    case Knitting = 'knitting';
    case Embroidery = 'embroidery';
    case Buttons = 'buttons';
    case Ironing = 'ironing';
    case Weaving = 'weaving';
}
