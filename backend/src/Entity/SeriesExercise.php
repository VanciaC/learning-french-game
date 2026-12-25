<?php

namespace App\Entity;

use App\Exception\ExerciseAlreadyAnsweredException;
use App\Exception\NothingToClaimException;
use App\Exception\UnknownChoiceException;
use App\Repository\SeriesExerciseRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: SeriesExerciseRepository::class)]
#[ORM\UniqueConstraint(name: 'UNIQ_SERIES_EXERCISE', fields: ['series', 'exercise'])]
class SeriesExercise
{
    /** La place d'un long essai. Les questions courtes ont leur propre limite, à l'écran. */
    public const int MAX_LENGTH = 6000;

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $answer = null;

    #[ORM\Column(nullable: true)]
    private ?bool $correct = null;

    public function __construct(
        #[ORM\ManyToOne(inversedBy: 'exercises')]
        #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
        private Series $series,
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false)]
        private Exercise $exercise,
        #[ORM\Column]
        private int $position,
        #[ORM\Column]
        private bool $isNew,
    ) {
    }

    public function answer(string $answer): void
    {
        if ($this->isAnswered()) {
            throw new ExerciseAlreadyAnsweredException();
        }

        if (!$this->exercise->isAcceptable($answer)) {
            throw new UnknownChoiceException();
        }

        $this->answer = $answer;
        $this->correct = $this->exercise->isSolvedBy($answer);
    }

    /** « J'avais écrit cette idée, avec d'autres mots » : la joueuse se corrige elle-même, grille en main. */
    public function claim(): void
    {
        if (null === $this->exercise->getRubric() || false !== $this->correct) {
            throw new NothingToClaimException();
        }

        $this->correct = true;
    }

    public function isAnswered(): bool
    {
        return null !== $this->answer;
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getSeries(): Series
    {
        return $this->series;
    }

    public function getExercise(): Exercise
    {
        return $this->exercise;
    }

    public function getPosition(): int
    {
        return $this->position;
    }

    public function isNew(): bool
    {
        return $this->isNew;
    }

    public function getAnswer(): ?string
    {
        return $this->answer;
    }

    public function isCorrect(): ?bool
    {
        return $this->correct;
    }
}
