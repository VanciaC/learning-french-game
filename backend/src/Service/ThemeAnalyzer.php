<?php

namespace App\Service;

use App\Enum\ThemeState;
use App\ValueObject\ThemeResult;

/**
 * Repère ce que la joueuse sait déjà, et ce qu'elle a le plus besoin de travailler.
 */
final readonly class ThemeAnalyzer
{
    /**
     * @param list<array{exerciseId: int, theme: string, correct: bool}> $answers de la plus ancienne à la plus récente
     *
     * @return array<string, ThemeResult> par thème
     */
    public function analyze(array $answers): array
    {
        $byTheme = [];
        foreach ($answers as ['theme' => $theme, 'correct' => $correct]) {
            $byTheme[$theme][] = $correct;
        }

        return array_map(fn (array $themeAnswers) => new ThemeResult($themeAnswers), $byTheme);
    }

    /**
     * @param list<array{exerciseId: int, theme: string, correct: bool}> $answers de la plus ancienne à la plus récente
     *
     * @return string|null null tant qu'aucun thème ne pose problème
     */
    public function findWeakest(array $answers): ?string
    {
        $weak = array_filter(
            $this->analyze($answers),
            fn (ThemeResult $result) => ThemeState::Weak === $result->getState(),
        );
        $rates = array_map(fn (ThemeResult $result) => $result->getRate(), $weak);

        return [] === $rates ? null : array_search(min($rates), $rates, true);
    }
}
