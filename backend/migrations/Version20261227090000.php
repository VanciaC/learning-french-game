<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261227090000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Retient quand la nuit est tombée sur le village, une fois la tournée finie';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE user ADD night_fell_at DATETIME DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE user DROP night_fell_at');
    }
}
