<?php

namespace App\Dto;

use App\Enum\Wallpaper;

final readonly class WorkshopRequest
{
    public function __construct(
        public Wallpaper $wallpaper,
    ) {
    }
}
