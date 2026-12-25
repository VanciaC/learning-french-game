<?php

namespace App\Command;

use App\Service\ExerciseImporter;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(name: 'app:exercises:import', description: 'Charge les exercices de français dans la base')]
final readonly class ImportExercisesCommand
{
    public function __construct(private ExerciseImporter $importer)
    {
    }

    public function __invoke(SymfonyStyle $io): int
    {
        $io->success(sprintf('%d exercices à jour.', $this->importer->import()));

        return Command::SUCCESS;
    }
}
