<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261226120000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Présente une émission avant l\'écoute : qui parle, et de quoi';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE document ADD introduction VARCHAR(500) DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE document DROP introduction');
    }
}
