<?php

namespace App\ValueObject;

/**
 * Ce que la joueuse a donné comme dernière réponse à chaque exercice, du plus anciennement vu au plus récent.
 */
final readonly class AnswerHistory
{
    /**
     * @param array<int, bool> $lastResults numéro de l'exercice => bonne réponse ?
     */
    private function __construct(private array $lastResults)
    {
    }

    /**
     * @param list<array{exerciseId: int, theme: string, correct: bool}> $answers de la plus ancienne à la plus récente
     */
    public static function fromAnswers(array $answers): self
    {
        $results = [];
        foreach ($answers as ['exerciseId' => $id, 'correct' => $correct]) {
            // On retire puis on remet, pour que l'exercice passe à la fin.
            unset($results[$id]);
            $results[$id] = $correct;
        }

        return new self($results);
    }

    public function hasSeen(int $exerciseId): bool
    {
        return isset($this->lastResults[$exerciseId]);
    }

    /**
     * @return int[]
     */
    public function getSucceededIds(): array
    {
        return array_keys($this->lastResults, true, true);
    }

    /**
     * @return int[]
     */
    public function getMissedIds(): array
    {
        return array_keys($this->lastResults, false, true);
    }
}
