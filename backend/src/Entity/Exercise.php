<?php

namespace App\Entity;

use App\Repository\ExerciseRepository;
use App\ValueObject\ExerciseContent;
use App\ValueObject\Rubric;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: ExerciseRepository::class)]
class Exercise
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(type: Types::TEXT)]
    private string $sentence;

    /** Un essai modèle tient sur une page. */
    #[ORM\Column(type: Types::TEXT)]
    private string $answer;

    /** @var string[] */
    #[ORM\Column]
    private array $distractors;

    #[ORM\Column(type: Types::TEXT)]
    private string $explanation;

    /** Ce que la phrase fait travailler : cause, condition… */
    #[ORM\Column(length: 30)]
    private string $theme;

    #[ORM\Column(length: 255)]
    private string $source;

    /**
     * Ce qu'on attend d'une réponse rédigée. Vide quand il suffit de choisir.
     *
     * @var array{needed: int, ideas: list<array{label: string, clues: list<string>}>, minWords?: int|null}|null
     */
    #[ORM\Column(nullable: true)]
    private ?array $rubric = null;

    /** Le texte à lire avant de répondre, s'il y en a un. */
    #[ORM\ManyToOne]
    private ?Document $document = null;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false)]
        private Quest $quest,
        #[ORM\Column(length: 50, unique: true)]
        private string $code,
        ExerciseContent $content,
    ) {
        $this->rewrite($content);
    }

    public function rewrite(ExerciseContent $content): void
    {
        $this->theme = $content->theme;
        $this->sentence = $content->sentence;
        $this->answer = $content->answer;
        $this->distractors = $content->distractors;
        $this->explanation = $content->explanation;
        $this->source = $content->source;
        $this->document = $content->document;
        $this->rubric = $content->rubric ? get_object_vars($content->rubric) : null;
    }

    /**
     * Rangés par ordre alphabétique : la place d'un choix ne trahit jamais la réponse.
     * Une question à réponse rédigée n'en propose aucun.
     *
     * @return string[]
     */
    public function getChoices(): array
    {
        if ($this->rubric) {
            return [];
        }

        $choices = [$this->answer, ...$this->distractors];
        sort($choices);

        return $choices;
    }

    public function isAcceptable(string $answer): bool
    {
        return null !== $this->rubric || in_array($answer, $this->getChoices(), true);
    }

    public function isSolvedBy(string $answer): bool
    {
        return $this->getRubric()?->isMetBy($answer) ?? $answer === $this->answer;
    }

    public function getRubric(): ?Rubric
    {
        return $this->rubric ? Rubric::fromArray($this->rubric) : null;
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getQuest(): Quest
    {
        return $this->quest;
    }

    public function getCode(): string
    {
        return $this->code;
    }

    public function getSentence(): string
    {
        return $this->sentence;
    }

    public function getAnswer(): string
    {
        return $this->answer;
    }

    public function getExplanation(): string
    {
        return $this->explanation;
    }

    public function getTheme(): string
    {
        return $this->theme;
    }

    public function getSource(): string
    {
        return $this->source;
    }

    public function getDocument(): ?Document
    {
        return $this->document;
    }
}
