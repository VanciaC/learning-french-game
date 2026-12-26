<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261230090000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Les mots enregistrés dans le carnet';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE saved_word (
                id INT AUTO_INCREMENT NOT NULL,
                text VARCHAR(120) NOT NULL COLLATE `utf8mb4_bin`,
                definition VARCHAR(600) NOT NULL,
                known TINYINT NOT NULL,
                saved_at DATETIME NOT NULL,
                nature VARCHAR(60) DEFAULT NULL,
                context VARCHAR(500) DEFAULT NULL,
                place VARCHAR(20) DEFAULT NULL,
                user_id INT NOT NULL,
                INDEX IDX_CDCE8704A76ED395 (user_id),
                UNIQUE INDEX UNIQ_USER_TEXT (user_id, text),
                PRIMARY KEY (id)
            ) DEFAULT CHARACTER SET utf8mb4
            SQL);
        $this->addSql('ALTER TABLE saved_word ADD CONSTRAINT FK_CDCE8704A76ED395 FOREIGN KEY (user_id) REFERENCES `user` (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE saved_word');
    }
}
