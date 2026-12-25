<?php

namespace App\Service;

use App\Entity\Document;
use App\Repository\DocumentRepository;
use App\ValueObject\Publication;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

/**
 * Lit data/documents/{parcours}/{lieu}.json. Relancer l'import met à jour, sans doublon.
 */
final readonly class DocumentImporter
{
    public function __construct(
        #[Autowire('%kernel.project_dir%/data/documents')]
        private string $directory,
        private DocumentRepository $documents,
        private EntityManagerInterface $em,
    ) {
    }

    /**
     * @return array<string, Document> rangés par code
     */
    public function import(): array
    {
        $documents = [];

        foreach (glob($this->directory.'/*/*.json') as $file) {
            foreach (json_decode(file_get_contents($file), true, flags: JSON_THROW_ON_ERROR) as $row) {
                $publication = isset($row['publication']) ? Publication::fromArray($row['publication']) : null;
                $introduction = $row['introduction'] ?? null;
                $document = $this->documents->findOneBy(['code' => $row['code']]);

                if ($document) {
                    $document->rewrite($row['title'], $row['genre'], $row['paragraphs'], $publication, $introduction);
                } else {
                    $document = new Document($row['code'], $row['title'], $row['genre'], $row['paragraphs'], $publication, $introduction);
                    $this->em->persist($document);
                }

                $documents[$row['code']] = $document;
            }
        }

        return $documents;
    }
}
