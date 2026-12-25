<?php

namespace App\Entity;

use App\Exception\ExerciseAlreadyAnsweredException;
use App\Exception\UnknownChoiceException;
use App\Repository\SeriesExerciseRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: SeriesExerciseRepository::class)]
#[ORM\UniqueConstraint(name: 'UNIQ_SERIES_EXERCISE', fields: ['series', 'exercise'])]
class SeriesExercise
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 255, nullable: true)]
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

        if (!in_array($answer, $this->exercise->getChoices(), true)) {
            throw new UnknownChoiceException();
        }

        $this->answer = $answer;
        $this->correct = $answer === $this->exercise->getAnswer();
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
