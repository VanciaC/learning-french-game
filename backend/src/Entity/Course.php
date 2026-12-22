<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
class Course
{
    public const DEFAULT_CODE = 'fr-c1';

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    public function __construct(
        #[ORM\Column(length: 20, unique: true)]
        private string $code,
        #[ORM\Column(length: 5)]
        private string $language,
        #[ORM\Column(length: 10)]
        private string $level,
        #[ORM\Column(length: 50)]
        private string $exam,
    ) {
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getCode(): string
    {
        return $this->code;
    }

    public function getLanguage(): string
    {
        return $this->language;
    }

    public function getLevel(): string
    {
        return $this->level;
    }

    public function getExam(): string
    {
        return $this->exam;
    }
}
