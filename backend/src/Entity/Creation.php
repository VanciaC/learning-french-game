<?php

namespace App\Entity;

use App\Enum\Color;
use App\Enum\SewingStep;
use App\Exception\CreationAlreadySoldException;
use App\Exception\CreationNotFinishedException;
use App\Exception\UnexpectedStepException;
use App\Repository\CreationRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: CreationRepository::class)]
class Creation
{
    /** En dessous, l'étape laisse une trace sur le vêtement : les mêmes seuils que flaws.ts. */
    private const CLEAN_SCORE = 70;
    private const PASSABLE_SCORE = 50;

    /** Un vêtement avec un gros défaut est au mieux « Bancal », avec un petit au mieux « Portable ». */
    private const MAX_WITH_BIG_FLAW = 49;
    private const MAX_WITH_SMALL_FLAW = 64;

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

    #[ORM\Column(nullable: true)]
    private ?\DateTimeImmutable $soldAt = null;

    #[ORM\Column(nullable: true)]
    private ?int $soldPrice = null;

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
        #[ORM\Column(options: ['default' => 0])]
        private int $materialsValue = 0,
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
     * Connue seulement quand le vêtement est fini. L'étape la plus ratée compte
     * autant que la moyenne de toutes : une grosse erreur ne se rattrape pas.
     */
    public function getQuality(): ?int
    {
        if (null !== $this->getCurrentStep()) {
            return null;
        }

        $worst = min($this->scores);
        $average = array_sum($this->scores) / count($this->scores);
        $quality = (int) round(($average + $worst) / 2);

        return match (true) {
            $worst < self::PASSABLE_SCORE => min($quality, self::MAX_WITH_BIG_FLAW),
            $worst < self::CLEAN_SCORE => min($quality, self::MAX_WITH_SMALL_FLAW),
            default => $quality,
        };
    }

    public function isFinished(): bool
    {
        return null === $this->getCurrentStep();
    }

    public function getMaterialsValue(): int
    {
        return $this->materialsValue;
    }

    public function getSoldPrice(): ?int
    {
        return $this->soldPrice;
    }

    public function sell(int $price): void
    {
        if (!$this->isFinished()) {
            throw new CreationNotFinishedException();
        }

        if (null !== $this->soldAt) {
            throw new CreationAlreadySoldException();
        }

        $this->soldAt = new \DateTimeImmutable();
        $this->soldPrice = $price;
    }
}
