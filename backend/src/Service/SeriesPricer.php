<?php

namespace App\Service;

use App\Entity\Series;

final readonly class SeriesPricer
{
    private const float REVIEW_SHARE = 0.5;

    /**
     * Une bonne réponse vaut sa part de la récompense. Déjà connue, elle vaut la moitié, ou rien si les
     * révisions du jour ne sont plus payées.
     */
    public function getPrice(Series $series, bool $paysReview): int
    {
        $reviewShare = $paysReview ? self::REVIEW_SHARE : 0;
        $exercises = $series->getExercises();

        $shares = 0;
        foreach ($exercises as $item) {
            if ($item->isCorrect()) {
                $shares += $item->isNew() ? 1 : $reviewShare;
            }
        }

        return (int) round($series->getQuest()->getRewardCoins() * $shares / count($exercises));
    }
}
