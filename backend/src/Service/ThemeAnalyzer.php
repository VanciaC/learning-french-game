<?php

namespace App\Service;

/**
 * Repère ce que la joueuse a le plus besoin de travailler.
 */
final readonly class ThemeAnalyzer
{
    private const int MIN_ANSWERS = 3;
    private const float MASTERED = 0.8;

    /**
     * @param list<array{exerciseId: int, theme: string, correct: bool}> $answers
     *
     * @return string|null null tant qu'aucun thème ne pose problème
     */
    public function findWeakest(array $answers): ?string
    {
        $results = [];
        foreach ($answers as $answer) {
            $results[$answer['theme']][] = $answer['correct'] ? 1 : 0;
        }

        $rates = [];
        foreach ($results as $theme => $scores) {
            $rate = array_sum($scores) / count($scores);

            if (count($scores) >= self::MIN_ANSWERS && $rate < self::MASTERED) {
                $rates[$theme] = $rate;
            }
        }

        return [] === $rates ? null : array_search(min($rates), $rates, true);
    }
}
