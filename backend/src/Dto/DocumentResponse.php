<?php

namespace App\Dto;

use App\Entity\Document;
use App\ValueObject\Publication;

final readonly class DocumentResponse
{
    /**
     * @param string[] $paragraphs
     */
    public function __construct(
        public string $title,
        public string $genre,
        public array $paragraphs,
        public ?Publication $publication,
    ) {
    }

    public static function fromDocument(Document $document): self
    {
        return new self($document->getTitle(), $document->getGenre(), $document->getParagraphs(), $document->getPublication());
    }
}
