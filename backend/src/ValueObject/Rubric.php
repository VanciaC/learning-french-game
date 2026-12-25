<?php

namespace App\ValueObject;

use function Symfony\Component\String\u;

/**
 * Ce qu'une réponse rédigée doit contenir, comme la grille d'un correcteur du DALF.
 *
 * Aucune IA ici : chaque idée attendue a des indices, des débuts de mots qui la trahissent. « dechet » reconnaît
 * « déchet » et « déchets ». Un indice peut manquer une idée dite autrement, alors la joueuse peut la réclamer.
 */
final readonly class Rubric
{
    /**
     * @param list<array{label: string, clues: list<string>}> $ideas
     */
    public function __construct(
        /** Le nombre d'idées à donner : on en demande parfois deux parmi quatre. */
        public int $needed,
        public array $ideas,
        /**
         * La longueur demandée, pour un essai. Aucun indice ne dit si une page est bien écrite :
         * ses critères n'en ont pas, et c'est la joueuse qui se note, à côté de l'essai modèle.
         */
        public ?int $minWords = null,
    ) {
    }

    /**
     * @param array{needed: int, ideas: list<array{label: string, clues: list<string>}>, minWords?: int|null} $row
     */
    public static function fromArray(array $row): self
    {
        return new self($row['needed'], $row['ideas'], $row['minWords'] ?? null);
    }

    public function isMetBy(string $answer): bool
    {
        return count(array_filter($this->findIdeas($answer))) >= $this->needed;
    }

    /**
     * @return array<string, bool> chaque idée attendue, trouvée ou non
     */
    public function findIdeas(string $answer): array
    {
        $words = self::simplify($answer);

        $found = [];
        foreach ($this->ideas as ['label' => $label, 'clues' => $clues]) {
            $found[$label] = array_any(
                $clues,
                fn (string $clue) => 1 === preg_match('/\b'.preg_quote(self::simplify($clue), '/').'/', $words),
            );
        }

        return $found;
    }

    /** Sans accents ni majuscules : on corrige les idées, pas l'orthographe. */
    private static function simplify(string $text): string
    {
        return u($text)->ascii()->lower()->toString();
    }
}
