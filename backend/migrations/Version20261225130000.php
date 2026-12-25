<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261225130000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Ajoute le thème et la source de chaque exercice';
    }

    public function up(Schema $schema): void
    {
        // Les phrases déjà en base restent vides jusqu'au prochain app:exercises:import.
        $this->addSql("ALTER TABLE exercise ADD theme VARCHAR(30) DEFAULT '' NOT NULL, ADD source VARCHAR(255) DEFAULT '' NOT NULL");
        $this->addSql('ALTER TABLE exercise ALTER theme DROP DEFAULT, ALTER source DROP DEFAULT');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE exercise DROP theme, DROP source');
    }
}
