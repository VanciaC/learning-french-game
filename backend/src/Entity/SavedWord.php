<?php

namespace App\Entity;

use App\Enum\Place;
use App\Repository\SavedWordRepository;
use Doctrine\ORM\Mapping as ORM;

/** Un mot ou une expression que la joueuse garde dans son carnet, pour l'apprendre à son rythme. */
#[ORM\Entity(repositoryClass: SavedWordRepository::class)]
#[ORM\UniqueConstraint(name: 'UNIQ_USER_TEXT', fields: ['user', 'text'])]
class SavedWord
{
    public const int TEXT_MAX_LENGTH = 120;
    public const int NATURE_MAX_LENGTH = 60;
    public const int DEFINITION_MAX_LENGTH = 600;
    public const int CONTEXT_MAX_LENGTH = 500;

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    // Par défaut, MySQL confond « ou » et « où ». Avec _bin, il compare lettre par lettre.
    #[ORM\Column(length: self::TEXT_MAX_LENGTH, options: ['collation' => 'utf8mb4_bin'])]
    private string $text;

    #[ORM\Column(length: self::DEFINITION_MAX_LENGTH)]
    private string $definition;

    #[ORM\Column]
    private bool $known = false;

    #[ORM\Column]
    private \DateTimeImmutable $savedAt;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
        private User $user,
        string $text,
        string $definition,
        /** « nom masculin », « expression »... Vide quand la joueuse a écrit la définition elle-même. */
        #[ORM\Column(length: self::NATURE_MAX_LENGTH, nullable: true)]
        private ?string $nature = null,
        /** La phrase où elle l'a rencontré. */
        #[ORM\Column(length: self::CONTEXT_MAX_LENGTH, nullable: true)]
        private ?string $context = null,
        #[ORM\Column(length: 20, nullable: true)]
        private ?Place $place = null,
    ) {
        $this->text = trim($text);
        $this->savedAt = new \DateTimeImmutable();
        $this->define($definition);
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getUser(): User
    {
        return $this->user;
    }

    public function getText(): string
    {
        return $this->text;
    }

    public function getDefinition(): string
    {
        return $this->definition;
    }

    public function define(string $definition): void
    {
        $this->definition = trim($definition);
    }

    public function getNature(): ?string
    {
        return $this->nature;
    }

    public function getContext(): ?string
    {
        return $this->context;
    }

    public function getPlace(): ?Place
    {
        return $this->place;
    }

    public function getSavedAt(): \DateTimeImmutable
    {
        return $this->savedAt;
    }

    public function isKnown(): bool
    {
        return $this->known;
    }

    public function markAsKnown(): void
    {
        $this->known = true;
    }

    public function markForReview(): void
    {
        $this->known = false;
    }
}
