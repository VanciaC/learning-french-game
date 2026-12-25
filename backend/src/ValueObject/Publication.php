<?php

namespace App\ValueObject;

/**
 * Une œuvre publiée ailleurs, une émission ou un article, et ce qu'il faut citer pour avoir le droit de la montrer.
 */
final readonly class Publication
{
    public function __construct(
        public string $author,
        public string $license,
        /** La page d'origine. */
        public string $source,
        /** Le nom du fichier son, dans frontend/public/recordings. */
        public ?string $file,
        /** L'identifiant de la vidéo sur YouTube, quand elle y reste. */
        public ?string $video,
        /** L'image qui compte les lectures, quand l'éditeur demande de l'afficher. */
        public ?string $counter,
    ) {
    }

    /**
     * @param array{author: string, license: string, source: string, file?: string, video?: string, counter?: string} $row
     */
    public static function fromArray(array $row): self
    {
        return new self(
            $row['author'],
            $row['license'],
            $row['source'],
            $row['file'] ?? null,
            $row['video'] ?? null,
            $row['counter'] ?? null,
        );
    }
}
