<?php

namespace App\Command;

use App\Service\GameInstaller;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(name: 'app:game:install', description: 'Ajoute à la base ce qui manque au jeu, sans rien effacer')]
final readonly class InstallGameCommand
{
    public function __construct(private GameInstaller $installer)
    {
    }

    public function __invoke(SymfonyStyle $io): int
    {
        $io->success(sprintf('Le jeu est prêt, avec %d exercices.', $this->installer->install()));

        return Command::SUCCESS;
    }
}
