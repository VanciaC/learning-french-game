<?php

namespace App\Dto;

use App\Entity\Quest;
use App\Enum\PayRate;

final readonly class QuestResponse
{
    public function __construct(
        public int $id,
        public string $title,
        public string $description,
        public string $skill,
        public string $place,
        public int $rewardCoins,
        /** Ce que rapporte un sans-faute maintenant : tout, la moitié ou rien. */
        public int $nextRewardCoins,
        public bool $completed,
        public int $paidSeriesLeft,
        public int $paidSeriesPerDay,
    ) {
    }

    public static function fromQuest(Quest $quest, bool $completed, int $paidSeriesLeft, PayRate $nextRate): self
    {
        return new self(
            $quest->getId(),
            $quest->getTitle(),
            $quest->getDescription(),
            $quest->getSkill(),
            $quest->getActivity()->getPlace()->value,
            $quest->getRewardCoins(),
            $nextRate->apply($quest->getRewardCoins()),
            $completed,
            $paidSeriesLeft,
            $quest->getActivity()->getPlace()->getPaidSeriesPerDay(),
        );
    }
}
