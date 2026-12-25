<?php

namespace App\Service;

use App\Entity\Series;

final readonly class SeriesPricer
{
    private const float REVIEW_SHARE = 0.5;

    /**
     * Une bonne réponse vaut sa part de la récompense. Déjà vue, elle vaut la moitié, sauf au champ des
     * révisions, ou rien si les révisions du jour ne sont plus payées.
     */
    public function getPrice(Series $series, bool $paysReview): int
    {
        $place = $series->getQuest()->getActivity()->getPlace();
        $reviewShare = match (true) {
            !$paysReview => 0,
            $place->isMadeForReview() => 1,
            default => self::REVIEW_SHARE,
        };
        $exercises = $series->getExercises();

        $shares = 0;
        foreach ($exercises as $item) {
            if ($item->isCorrect()) {
                $shares += $item->isNew() ? 1 : $reviewShare;
            }
        }

        // Au champ, il peut rester une seule erreur : elle ne vaut pas une série entière.
        $size = max(ExercisePicker::SERIES_SIZE, count($exercises));

        return (int) round($series->getQuest()->getRewardCoins() * $shares / $size);
    }
}
