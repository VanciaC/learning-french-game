<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261224092417 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Ajoute les notes des étapes terminées à chaque vêtement';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE creation ADD scores JSON NOT NULL');
        $this->addSql("UPDATE creation SET scores = '[]'");
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE creation DROP scores');
    }
}
