<?php

namespace App\Entity;

use App\Repository\DocumentRepository;
use Doctrine\ORM\Mapping as ORM;

/**
 * Un texte que plusieurs exercices partagent : on le lit une fois, puis on répond à ses questions.
 */
#[ORM\Entity(repositoryClass: DocumentRepository::class)]
class Document
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    /** @var string[] */
    #[ORM\Column]
    private array $paragraphs;

    #[ORM\Column(length: 150)]
    private string $title;

    /** Chronique, reportage, tribune… */
    #[ORM\Column(length: 50)]
    private string $genre;

    /**
     * @param string[] $paragraphs
     */
    public function __construct(
        #[ORM\Column(length: 50, unique: true)]
        private string $code,
        string $title,
        string $genre,
        array $paragraphs,
    ) {
        $this->rewrite($title, $genre, $paragraphs);
    }

    /**
     * @param string[] $paragraphs
     */
    public function rewrite(string $title, string $genre, array $paragraphs): void
    {
        $this->title = $title;
        $this->genre = $genre;
        $this->paragraphs = $paragraphs;
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getCode(): string
    {
        return $this->code;
    }

    public function getTitle(): string
    {
        return $this->title;
    }

    public function getGenre(): string
    {
        return $this->genre;
    }

    /**
     * @return string[]
     */
    public function getParagraphs(): array
    {
        return $this->paragraphs;
    }
}
