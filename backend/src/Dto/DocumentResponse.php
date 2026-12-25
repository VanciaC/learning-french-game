<?php

namespace App\Dto;

use App\Entity\Document;
use App\ValueObject\Recording;

final readonly class DocumentResponse
{
    /**
     * @param string[] $paragraphs
     */
    public function __construct(
        public string $title,
        public string $genre,
        public array $paragraphs,
        public ?Recording $recording,
    ) {
    }

    public static function fromDocument(Document $document): self
    {
        return new self($document->getTitle(), $document->getGenre(), $document->getParagraphs(), $document->getRecording());
    }
}
