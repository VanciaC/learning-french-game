<?php

namespace App\Entity;

use App\Enum\Color;
use App\Enum\SewingStep;
use App\Exception\UnexpectedStepException;
use App\Repository\CreationRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: CreationRepository::class)]
class Creation
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column]
    private \DateTimeImmutable $startedAt;

    /**
     * @var list<int> une note sur 100 par étape terminée, dans l'ordre du modèle
     */
    #[ORM\Column]
    private array $scores = [];

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
        private User $user,
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false)]
        private Pattern $pattern,
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false)]
        private Material $fabric,
        #[ORM\Column(length: 20, enumType: Color::class)]
        private Color $color,
        #[ORM\Column(length: 20, nullable: true, enumType: Color::class)]
        private ?Color $accentColor,
        #[ORM\Column(length: 20, enumType: Color::class)]
        private Color $threadColor,
        #[ORM\Column(length: 20, nullable: true, enumType: Color::class)]
        private ?Color $buttonColor = null,
    ) {
        $this->startedAt = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getUser(): User
    {
        return $this->user;
    }

    public function getPattern(): Pattern
    {
        return $this->pattern;
    }

    public function getFabric(): Material
    {
        return $this->fabric;
    }

    public function getColor(): Color
    {
        return $this->color;
    }

    public function getAccentColor(): ?Color
    {
        return $this->accentColor;
    }

    public function getThreadColor(): Color
    {
        return $this->threadColor;
    }

    public function getButtonColor(): ?Color
    {
        return $this->buttonColor;
    }

    public function getStartedAt(): \DateTimeImmutable
    {
        return $this->startedAt;
    }

    /**
     * L'étape à faire maintenant, ou null quand le vêtement est fini.
     */
    public function getCurrentStep(): ?SewingStep
    {
        return $this->pattern->getSteps()[count($this->scores)] ?? null;
    }

    public function completeStep(SewingStep $step, int $score): void
    {
        if ($step !== $this->getCurrentStep()) {
            throw new UnexpectedStepException();
        }

        $this->scores[] = $score;
    }

    /**
     * @return list<int>
     */
    public function getScores(): array
    {
        return $this->scores;
    }

    /**
     * La moyenne des étapes, connue seulement quand le vêtement est fini.
     */
    public function getQuality(): ?int
    {
        if (null !== $this->getCurrentStep()) {
            return null;
        }

        return (int) round(array_sum($this->scores) / count($this->scores));
    }
}
