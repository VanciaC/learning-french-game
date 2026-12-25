<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261226000000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Relie une émission à son enregistrement, et accepte des réponses rédigées';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE document ADD publication JSON DEFAULT NULL');
        $this->addSql('ALTER TABLE exercise CHANGE answer answer VARCHAR(255) NOT NULL');
        $this->addSql('ALTER TABLE exercise ADD rubric JSON DEFAULT NULL');
        $this->addSql('ALTER TABLE series_exercise CHANGE answer answer VARCHAR(500) DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE document DROP publication');
        $this->addSql('ALTER TABLE exercise DROP rubric');
        $this->addSql('ALTER TABLE exercise CHANGE answer answer VARCHAR(100) NOT NULL');
        $this->addSql('ALTER TABLE series_exercise CHANGE answer answer VARCHAR(100) DEFAULT NULL');
    }
}
