<?php

namespace App\ValueObject;

use App\Enum\ThemeState;

/**
 * Où la joueuse en est sur un thème. Seules ses dernières réponses comptent :
 * une fois la règle comprise, les vieilles erreurs ne doivent plus la suivre.
 */
final readonly class ThemeResult
{
    public const int MIN_ANSWERS = 3;
    private const int LAST_ANSWERS = 10;
    private const float KNOWN_RATE = 0.8;

    /**
     * @param list<bool> $answers de la plus ancienne à la plus récente
     */
    public function __construct(private array $answers = [])
    {
    }

    public function countAnswers(): int
    {
        return count($this->answers);
    }

    public function getRate(): float
    {
        $last = array_slice($this->answers, -self::LAST_ANSWERS);

        return [] === $last ? 0.0 : count(array_filter($last)) / count($last);
    }

    public function getState(): ThemeState
    {
        return match (true) {
            $this->countAnswers() < self::MIN_ANSWERS => ThemeState::New,
            $this->getRate() < self::KNOWN_RATE => ThemeState::Weak,
            default => ThemeState::Known,
        };
    }
}
