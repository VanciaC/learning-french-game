<?php

namespace App\Entity;

use App\Enum\Difficulty;
use App\Enum\Place;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\UniqueConstraint(name: 'UNIQ_ACTIVITY_COURSE_PLACE', fields: ['course', 'place'])]
class Activity
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false)]
        private Course $course,
        #[ORM\Column(length: 20, enumType: Place::class)]
        private Place $place,
        #[ORM\Column(length: 100)]
        private string $name,
        #[ORM\Column]
        private int $minutes,
        #[ORM\Column(enumType: Difficulty::class)]
        private Difficulty $difficulty,
        #[ORM\Column]
        private int $goal,
    ) {
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getCourse(): Course
    {
        return $this->course;
    }

    public function getPlace(): Place
    {
        return $this->place;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function getMinutes(): int
    {
        return $this->minutes;
    }

    public function getDifficulty(): Difficulty
    {
        return $this->difficulty;
    }

    public function getGoal(): int
    {
        return $this->goal;
    }

    public function getReward(): int
    {
        return $this->minutes * $this->difficulty->value;
    }
}
