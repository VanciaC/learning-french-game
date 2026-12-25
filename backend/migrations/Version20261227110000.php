<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261227110000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Paie l’examen blanc selon sa vraie durée, essai compris';
    }

    public function up(Schema $schema): void
    {
        $this->addSql("UPDATE activity SET minutes = 60 WHERE place = 'academy'");
    }

    public function down(Schema $schema): void
    {
        $this->addSql("UPDATE activity SET minutes = 30 WHERE place = 'academy'");
    }
}
