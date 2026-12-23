<?php

namespace App\Dto;

final readonly class MoveItemRequest
{
    public function __construct(
        public bool $placed,
    ) {
    }
}
