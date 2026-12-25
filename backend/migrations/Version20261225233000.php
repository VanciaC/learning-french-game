<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261225233000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Permet au personnage de porter des lunettes';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE hero ADD glasses TINYINT DEFAULT 0 NOT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE hero DROP glasses');
    }
}
