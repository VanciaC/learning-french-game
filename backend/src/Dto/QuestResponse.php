<?php

namespace App\Dto;

use App\Entity\Quest;

final readonly class QuestResponse
{
    public function __construct(
        public int $id,
        public string $title,
        public string $description,
        public string $skill,
        public string $place,
        public int $rewardCoins,
        public bool $completed,
        public bool $hasExercises,
    ) {
    }

    public static function fromQuest(Quest $quest, bool $completed, bool $hasExercises): self
    {
        return new self(
            $quest->getId(),
            $quest->getTitle(),
            $quest->getDescription(),
            $quest->getSkill(),
            $quest->getActivity()->getPlace()->value,
            $quest->getRewardCoins(),
            $completed,
            $hasExercises,
        );
    }
}
