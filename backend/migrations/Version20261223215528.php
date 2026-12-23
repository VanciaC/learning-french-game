<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261223215528 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE item ADD category VARCHAR(20) DEFAULT \'tool\' NOT NULL');
        $this->addSql('ALTER TABLE user ADD wallpaper VARCHAR(20) DEFAULT \'cream\' NOT NULL');
        $this->addSql('ALTER TABLE user_item ADD placed TINYINT DEFAULT 1 NOT NULL');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE item DROP category');
        $this->addSql('ALTER TABLE user DROP wallpaper');
        $this->addSql('ALTER TABLE user_item DROP placed');
    }
}
