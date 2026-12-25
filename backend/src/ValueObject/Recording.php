<?php

namespace App\ValueObject;

/**
 * Une vraie émission, et ce qu'il faut citer pour avoir le droit de la diffuser.
 * C'est soit un fichier à nous, soit une vidéo qui reste chez YouTube.
 */
final readonly class Recording
{
    public function __construct(
        /** Le nom du fichier, dans frontend/public/recordings. */
        public ?string $file,
        /** L'identifiant de la vidéo sur YouTube. */
        public ?string $video,
        public string $author,
        public string $license,
        /** La page de l'émission complète. */
        public string $source,
    ) {
    }

    /**
     * @param array{file?: string, video?: string, author: string, license: string, source: string} $row
     */
    public static function fromArray(array $row): self
    {
        return new self($row['file'] ?? null, $row['video'] ?? null, $row['author'], $row['license'], $row['source']);
    }
}
