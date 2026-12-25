<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261225230000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Donne un personnage à chaque compte';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE hero (
                id INT AUTO_INCREMENT NOT NULL,
                name VARCHAR(20) NOT NULL,
                gender VARCHAR(10) NOT NULL,
                haircut VARCHAR(20) NOT NULL,
                hair_color VARCHAR(20) NOT NULL,
                skin VARCHAR(20) NOT NULL,
                outfit VARCHAR(20) NOT NULL,
                scarf VARCHAR(20) DEFAULT NULL,
                PRIMARY KEY (id)
            ) DEFAULT CHARACTER SET utf8mb4
            SQL);
        $this->addSql('ALTER TABLE user ADD hero_id INT DEFAULT NULL');
        $this->addSql('ALTER TABLE user ADD CONSTRAINT FK_8D93D64945B0BCD FOREIGN KEY (hero_id) REFERENCES hero (id)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_8D93D64945B0BCD ON user (hero_id)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE user DROP FOREIGN KEY FK_8D93D64945B0BCD');
        $this->addSql('DROP INDEX UNIQ_8D93D64945B0BCD ON user');
        $this->addSql('ALTER TABLE user DROP hero_id');
        $this->addSql('DROP TABLE hero');
    }
}
