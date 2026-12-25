<?php

namespace App\Service;

use App\Entity\Series;
use App\Enum\PayRate;

final readonly class SeriesPricer
{
    private const float REVIEW_SHARE = 0.5;
    /** Comme sur le relevé de notes : l'essai compte autant que les six autres questions d'écriture. */
    private const int ESSAY_SHARES = 6;

    /**
     * Une bonne réponse vaut sa part de la récompense. Déjà vue, elle vaut la moitié, sauf au champ des
     * révisions. Le tarif dépend du moment : la première série du jour, une suivante, ou la nuit.
     */
    public function getPrice(Series $series, PayRate $rate): int
    {
        $isMadeForReview = $series->getQuest()->getActivity()->getPlace()->isMadeForReview();
        $reviewShare = $isMadeForReview ? 1 : self::REVIEW_SHARE;

        $shares = $total = 0;
        foreach ($series->getExercises() as $item) {
            $weight = $item->getExercise()->getRubric()?->minWords ? self::ESSAY_SHARES : 1;
            $total += $weight;

            if ($item->isCorrect()) {
                $shares += $weight * ($item->isNew() ? 1 : $reviewShare);
            }
        }

        // Au champ, il peut rester une seule erreur : elle ne vaut pas une série entière.
        $size = max(ExercisePicker::SERIES_SIZE, $total);

        return $rate->apply($series->getQuest()->getRewardCoins() * $shares / $size);
    }
}
