<?php

namespace App\Entity;

use App\Repository\QuestRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Attribute\Groups;

#[ORM\Entity(repositoryClass: QuestRepository::class)]
class Quest
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false)]
        private Activity $activity,
        #[ORM\Column(length: 255)]
        private string $title,
        #[ORM\Column(type: Types::TEXT)]
        private string $description,
    ) {
    }

    #[Groups('quest:read')]
    public function getId(): ?int
    {
        return $this->id;
    }

    public function getActivity(): Activity
    {
        return $this->activity;
    }

    #[Groups('quest:read')]
    public function getTitle(): string
    {
        return $this->title;
    }

    #[Groups('quest:read')]
    public function getDescription(): string
    {
        return $this->description;
    }

    #[Groups('quest:read')]
    public function getSkill(): string
    {
        return $this->activity->getName();
    }

    #[Groups('quest:read')]
    public function getRewardCoins(): int
    {
        return $this->activity->getReward();
    }
}