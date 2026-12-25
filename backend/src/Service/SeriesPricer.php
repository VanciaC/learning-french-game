<?php

namespace App\Service;

use App\Entity\Series;

final readonly class SeriesPricer
{
    private const float REVIEW_SHARE = 0.5;

    /**
     * Une bonne réponse vaut sa part de la récompense. Déjà vue, elle vaut la moitié, sauf au champ des
     * révisions. De nuit, quand le lieu est fermé, rien n'est payé.
     */
    public function getPrice(Series $series, bool $isOpen): int
    {
        if (!$isOpen) {
            return 0;
        }

        $isMadeForReview = $series->getQuest()->getActivity()->getPlace()->isMadeForReview();
        $reviewShare = $isMadeForReview ? 1 : self::REVIEW_SHARE;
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
