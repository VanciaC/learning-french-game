<?php

namespace App\Tests\Service;

use App\Enum\ThemeState;
use App\Service\ThemeAnalyzer;
use PHPUnit\Framework\TestCase;

class ThemeAnalyzerTest extends TestCase
{
    public function testFindsTheThemeWithTheLowestSuccessRate(): void
    {
        $answers = [
            ...$this->answers('cause', [true, false, true]),
            ...$this->answers('condition', [false, false, true]),
            ...$this->answers('goal', [true, true, true]),
        ];

        self::assertSame('condition', (new ThemeAnalyzer())->findWeakest($answers));
    }

    public function testWaitsForEnoughAnswersBeforeJudging(): void
    {
        self::assertNull((new ThemeAnalyzer())->findWeakest($this->answers('cause', [false, false])));
    }

    public function testNothingToWorkOnWhenEverythingIsMastered(): void
    {
        self::assertNull((new ThemeAnalyzer())->findWeakest($this->answers('cause', [true, true, true, true, false])));
    }

    public function testForgivesOldMistakes(): void
    {
        $results = [...array_fill(0, 8, false), ...array_fill(0, 8, true), false, true];

        $cause = (new ThemeAnalyzer())->analyze($this->answers('cause', $results))['cause'];

        self::assertSame(0.9, $cause->getRate());
        self::assertSame(ThemeState::Known, $cause->getState());
    }

    /**
     * @param bool[] $results
     *
     * @return list<array{exerciseId: int, theme: string, correct: bool}>
     */
    private function answers(string $theme, array $results): array
    {
        return array_map(
            fn (bool $correct) => ['exerciseId' => 1, 'theme' => $theme, 'correct' => $correct],
            $results,
        );
    }
}
