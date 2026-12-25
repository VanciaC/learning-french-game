<?php

namespace App\Tests\ValueObject;

use App\ValueObject\Rubric;
use PHPUnit\Framework\Attributes\TestWith;
use PHPUnit\Framework\TestCase;

class RubricTest extends TestCase
{
    #[TestWith(['On réduit les DÉCHETS et on rencontre ses voisins.', true])]
    #[TestWith(['On réduit les déchets.', false])]
    #[TestWith(['C’est utile.', false])]
    public function testAnAnswerNeedsEnoughIdeas(string $answer, bool $isMet): void
    {
        self::assertSame($isMet, $this->rubric()->isMetBy($answer));
    }

    public function testItSaysWhichIdeasAreMissing(): void
    {
        self::assertSame(
            ['moins de déchets' => true, 'des voisins' => false, 'de l’argent' => false],
            $this->rubric()->findIdeas('Moins de déchets !'),
        );
    }

    public function testAClueIsTheBeginningOfAWord(): void
    {
        self::assertFalse($this->rubric()->findIdeas('Elle est coupable.')['de l’argent']);
        self::assertTrue($this->rubric()->findIdeas('Des économies.')['de l’argent']);
    }

    private function rubric(): Rubric
    {
        return new Rubric(2, [
            ['label' => 'moins de déchets', 'clues' => ['dechet', 'jet']],
            ['label' => 'des voisins', 'clues' => ['voisin', 'rencontr']],
            ['label' => 'de l’argent', 'clues' => ['econom', 'argent', 'able']],
        ]);
    }
}
