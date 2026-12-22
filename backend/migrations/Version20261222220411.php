<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261222220411 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE quest_completion (id INT AUTO_INCREMENT NOT NULL, completed_at DATETIME NOT NULL, coins_earned INT NOT NULL, user_id INT NOT NULL, quest_id INT NOT NULL, UNIQUE INDEX UNIQ_COMPLETION_USER_QUEST (user_id, quest_id), INDEX IDX_B0783095A76ED395 (user_id), INDEX IDX_B0783095209E9EF4 (quest_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE quest_completion ADD CONSTRAINT FK_B0783095A76ED395 FOREIGN KEY (user_id) REFERENCES user (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE quest_completion ADD CONSTRAINT FK_B0783095209E9EF4 FOREIGN KEY (quest_id) REFERENCES quest (id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE quest_completion DROP FOREIGN KEY FK_B0783095A76ED395');
        $this->addSql('ALTER TABLE quest_completion DROP FOREIGN KEY FK_B0783095209E9EF4');
        $this->addSql('DROP TABLE quest_completion');
    }
}
