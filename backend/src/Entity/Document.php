<?php

namespace App\Entity;

use App\Repository\DocumentRepository;
use App\ValueObject\Publication;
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

    /** @var array{file: string, author: string, license: string, source: string}|null */
    #[ORM\Column(nullable: true)]
    private ?array $publication;

    /** Qui parle, et de quoi : à lire avant d'écouter. Un texte à lire s'en passe. */
    #[ORM\Column(length: 500, nullable: true)]
    private ?string $introduction;

    /**
     * @param string[] $paragraphs
     */
    public function __construct(
        #[ORM\Column(length: 50, unique: true)]
        private string $code,
        string $title,
        string $genre,
        array $paragraphs,
        ?Publication $publication = null,
        ?string $introduction = null,
    ) {
        $this->rewrite($title, $genre, $paragraphs, $publication, $introduction);
    }

    /**
     * @param string[] $paragraphs
     */
    public function rewrite(string $title, string $genre, array $paragraphs, ?Publication $publication = null, ?string $introduction = null): void
    {
        $this->title = $title;
        $this->genre = $genre;
        $this->paragraphs = $paragraphs;
        $this->publication = $publication ? get_object_vars($publication) : null;
        $this->introduction = $introduction;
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

    /** Ce qu'on écoute à la radio. Un texte à lire n'en a pas. */
    public function getPublication(): ?Publication
    {
        return $this->publication ? Publication::fromArray($this->publication) : null;
    }

    public function getIntroduction(): ?string
    {
        return $this->introduction;
    }
}
