<?php

namespace App\Entity;

use App\Repository\QuestCompletionRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: QuestCompletionRepository::class)]
#[ORM\UniqueConstraint(name: 'UNIQ_COMPLETION_USER_QUEST', fields: ['user', 'quest'])]
class QuestCompletion
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column]
    private \DateTimeImmutable $completedAt;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
        private User $user,
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false)]
        private Quest $quest,
        #[ORM\Column]
        private int $coinsEarned,
    ) {
        $this->completedAt = new \DateTimeImmutable();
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

    public function getCoinsEarned(): int
    {
        return $this->coinsEarned;
    }

    public function getCompletedAt(): \DateTimeImmutable
    {
        return $this->completedAt;
    }
}
