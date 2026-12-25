<?php

namespace App\ValueObject;

/**
 * L'extrait d'une vraie émission, et ce qu'il faut citer pour avoir le droit de le diffuser.
 */
final readonly class Recording
{
    public function __construct(
        /** Le nom du fichier, dans frontend/public/recordings. */
        public string $file,
        public string $author,
        public string $license,
        /** La page de l'émission complète. */
        public string $source,
    ) {
    }

    /**
     * @param array{file: string, author: string, license: string, source: string} $row
     */
    public static function fromArray(array $row): self
    {
        return new self($row['file'], $row['author'], $row['license'], $row['source']);
    }
}
