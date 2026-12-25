<?php

namespace App\Dto;

final readonly class ClaimRequest
{
    public function __construct(public int $exerciseId)
    {
    }
}
