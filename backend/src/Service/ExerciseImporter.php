<?php

namespace App\Service;

use App\Entity\Exercise;
use App\Enum\Place;
use App\Repository\ExerciseRepository;
use App\Repository\QuestRepository;
use App\ValueObject\ExerciseContent;
use App\ValueObject\Rubric;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

/**
 * Lit data/exercises/{parcours}/{lieu}.json. Relancer l'import met à jour, sans doublon.
 */
final readonly class ExerciseImporter
{
    public function __construct(
        #[Autowire('%kernel.project_dir%/data/exercises')]
        private string $directory,
        private QuestRepository $quests,
        private ExerciseRepository $exercises,
        private DocumentImporter $documentImporter,
        private EntityManagerInterface $em,
    ) {
    }

    /**
     * @return int le nombre d'exercices lus
     */
    public function import(): int
    {
        $files = glob($this->directory.'/*/*.json')
            ?: throw new \RuntimeException(sprintf('Aucun fichier d’exercices dans %s.', $this->directory));

        $documents = $this->documentImporter->import();
        $count = 0;
        foreach ($files as $file) {
            $courseCode = basename(dirname($file));
            $place = Place::from(basename($file, '.json'));

            $quest = $this->quests->findOneByPlace($courseCode, $place)
                ?? throw new \RuntimeException(sprintf('Aucune quête pour %s/%s.', $courseCode, $place->value));

            $rows = json_decode(file_get_contents($file), true, flags: JSON_THROW_ON_ERROR);

            foreach ($rows as $row) {
                $content = new ExerciseContent(
                    $row['theme'],
                    $row['sentence'],
                    $row['answer'],
                    $row['distractors'],
                    $row['explanation'],
                    $row['source'],
                    isset($row['document']) ? $documents[$row['document']] : null,
                    isset($row['rubric']) ? Rubric::fromArray($row['rubric']) : null,
                );
                $exercise = $this->exercises->findOneBy(['code' => $row['code']]);

                if ($exercise) {
                    $exercise->rewrite($content);
                } else {
                    $this->em->persist(new Exercise($quest, $row['code'], $content));
                }
            }

            $count += count($rows);
        }

        $this->em->flush();

        return $count;
    }
}
