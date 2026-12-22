<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261222202150 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Rename yarn to coins';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE user RENAME COLUMN yarn TO coins');
        $this->addSql('ALTER TABLE quest RENAME COLUMN reward_yarn TO reward_coins');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE user RENAME COLUMN coins TO yarn');
        $this->addSql('ALTER TABLE quest RENAME COLUMN reward_coins TO reward_yarn');
    }
}
