<?php

namespace App\Tests\Data;

use App\Service\ExercisePicker;
use App\ValueObject\Rubric;
use PHPUnit\Framework\TestCase;

class ExerciseFilesTest extends TestCase
{
    /** L'examen n'en prend qu'un à la fois : pas besoin de séries de six. */
    private const string ESSAYS = 'academy.json';

    public function testEveryExerciseIsPlayable(): void
    {
        $codes = [];

        foreach (glob(dirname(__DIR__, 2).'/data/exercises/*/*.json') as $file) {
            $rows = json_decode(file_get_contents($file), true, flags: JSON_THROW_ON_ERROR);
            if (self::ESSAYS !== basename($file)) {
                self::assertGreaterThanOrEqual(180, count($rows), basename($file).' : il faut 30 séries de 6');
            }

            foreach ($rows as $row) {
                // Un trou, une expression entre étoiles, ou une simple question.
                self::assertMatchesRegularExpression(
                    '/^[^*_]*(___|\*[^*_]+\*)?[^*_]*$/u',
                    $row['sentence'],
                    $row['code'].' : il faut au plus un trou ou une expression entre étoiles',
                );
                if (isset($row['rubric']['minWords'])) {
                    self::assertGreaterThanOrEqual(
                        $row['rubric']['minWords'],
                        count(preg_grep('/[\pL\pN]/u', preg_split('/\s+/u', $row['answer']))),
                        $row['code'].' : l’essai modèle doit respecter la longueur demandée',
                    );
                } elseif (isset($row['rubric'])) {
                    self::assertTrue(
                        Rubric::fromArray($row['rubric'])->isMetBy($row['answer']),
                        $row['code'].' : la réponse modèle doit contenir les idées attendues',
                    );
                } else {
                    $choices = [$row['answer'], ...$row['distractors']];
                    self::assertCount(4, array_unique($choices), $row['code'].' : il faut 4 choix différents');
                }
                self::assertNotSame('', $row['explanation'], $row['code'].' : il faut une explication');

                self::assertNotSame('', $row['theme'], $row['code'].' : il faut un thème');
                self::assertStringStartsWith('https://', $row['source'], $row['code'].' : il faut une source');

                $codes[] = $row['code'];
            }
        }

        self::assertNotEmpty($codes);
        self::assertSame($codes, array_unique($codes), 'Deux exercices ont le même code');
    }

    public function testEveryDocumentHasCompleteSeries(): void
    {
        $data = dirname(__DIR__, 2).'/data';
        $read = fn (string $file) => json_decode(file_get_contents($file), true, flags: JSON_THROW_ON_ERROR);

        foreach (glob($data.'/documents/*/*.json') as $file) {
            $documents = $read($file);
            $questions = $read(str_replace('/documents/', '/exercises/', $file));

            $counts = array_count_values(array_column($questions, 'document'));

            self::assertEqualsCanonicalizing(array_column($documents, 'code'), array_keys($counts));
            foreach ($counts as $code => $count) {
                self::assertSame(0, $count % ExercisePicker::SERIES_SIZE, $code.' : il faut des séries complètes');
            }
        }
    }
}
