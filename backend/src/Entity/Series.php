<?php

namespace App\Entity;

use App\Enum\PayRate;
use App\Repository\SeriesRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: SeriesRepository::class)]
class Series
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column]
    private \DateTimeImmutable $startedAt;

    #[ORM\Column(nullable: true)]
    private ?\DateTimeImmutable $finishedAt = null;

    #[ORM\Column(nullable: true)]
    private ?int $coinsEarned = null;

    /** Retenu pour payer au même tarif une réponse réclamée après la fin. */
    #[ORM\Column(nullable: true, enumType: PayRate::class)]
    private ?PayRate $payRate = null;

    /** @var Collection<int, SeriesExercise> */
    #[ORM\OneToMany(targetEntity: SeriesExercise::class, mappedBy: 'series', cascade: ['persist'])]
    #[ORM\OrderBy(['position' => 'ASC'])]
    private Collection $exercises;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
        private User $user,
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false)]
        private Quest $quest,
    ) {
        $this->startedAt = new \DateTimeImmutable();
        $this->exercises = new ArrayCollection();
    }

    public function add(Exercise $exercise, bool $isNew): void
    {
        $this->exercises->add(new SeriesExercise($this, $exercise, $this->exercises->count(), $isNew));
    }

    public function find(int $exerciseId): ?SeriesExercise
    {
        return $this->exercises->findFirst(
            fn (int $key, SeriesExercise $item) => $item->getExercise()->getId() === $exerciseId,
        );
    }

    public function isFullyAnswered(): bool
    {
        return $this->exercises->forAll(fn (int $key, SeriesExercise $item) => $item->isAnswered());
    }

    public function finish(int $coinsEarned, PayRate $payRate = PayRate::Full): void
    {
        $this->payRate = $payRate;
        $this->finishedAt = new \DateTimeImmutable();
        $this->coinsEarned = $coinsEarned;
    }

    /** Une réponse réclamée après la fin complète la paie, sans changer la date. */
    public function raise(int $coins): void
    {
        $this->coinsEarned += $coins;
    }

    public function isFinished(): bool
    {
        return null !== $this->finishedAt;
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getUser(): User
    {
        return $this->user;
    }

    public function getQuest(): Quest
    {
        return $this->quest;
    }

    public function getStartedAt(): \DateTimeImmutable
    {
        return $this->startedAt;
    }

    public function getFinishedAt(): ?\DateTimeImmutable
    {
        return $this->finishedAt;
    }

    public function getPayRate(): ?PayRate
    {
        return $this->payRate;
    }

    public function getCoinsEarned(): ?int
    {
        return $this->coinsEarned;
    }

    /**
     * @return SeriesExercise[]
     */
    public function getExercises(): array
    {
        return $this->exercises->toArray();
    }
}
