<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261222211829 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('DELETE FROM quest');
        $this->addSql('CREATE TABLE activity (id INT AUTO_INCREMENT NOT NULL, place VARCHAR(20) NOT NULL, name VARCHAR(100) NOT NULL, minutes INT NOT NULL, difficulty INT NOT NULL, goal INT NOT NULL, course_id INT NOT NULL, UNIQUE INDEX UNIQ_ACTIVITY_COURSE_PLACE (course_id, place), INDEX IDX_AC74095A591CC992 (course_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE course (id INT AUTO_INCREMENT NOT NULL, code VARCHAR(20) NOT NULL, language VARCHAR(5) NOT NULL, level VARCHAR(10) NOT NULL, exam VARCHAR(50) NOT NULL, UNIQUE INDEX UNIQ_169E6FB977153098 (code), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE enrollment (id INT AUTO_INCREMENT NOT NULL, total_earned INT NOT NULL, user_id INT NOT NULL, course_id INT NOT NULL, UNIQUE INDEX UNIQ_ENROLLMENT_USER_COURSE (user_id, course_id), INDEX IDX_DBDCD7E1A76ED395 (user_id), INDEX IDX_DBDCD7E1591CC992 (course_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE activity ADD CONSTRAINT FK_AC74095A591CC992 FOREIGN KEY (course_id) REFERENCES course (id)');
        $this->addSql('ALTER TABLE enrollment ADD CONSTRAINT FK_DBDCD7E1A76ED395 FOREIGN KEY (user_id) REFERENCES user (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE enrollment ADD CONSTRAINT FK_DBDCD7E1591CC992 FOREIGN KEY (course_id) REFERENCES course (id)');
        $this->addSql('ALTER TABLE quest DROP skill, CHANGE reward_coins activity_id INT NOT NULL');
        $this->addSql('ALTER TABLE quest ADD CONSTRAINT FK_4317F81781C06096 FOREIGN KEY (activity_id) REFERENCES activity (id)');
        $this->addSql('CREATE INDEX IDX_4317F81781C06096 ON quest (activity_id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE activity DROP FOREIGN KEY FK_AC74095A591CC992');
        $this->addSql('ALTER TABLE enrollment DROP FOREIGN KEY FK_DBDCD7E1A76ED395');
        $this->addSql('ALTER TABLE enrollment DROP FOREIGN KEY FK_DBDCD7E1591CC992');
        $this->addSql('DROP TABLE activity');
        $this->addSql('DROP TABLE course');
        $this->addSql('DROP TABLE enrollment');
        $this->addSql('ALTER TABLE quest DROP FOREIGN KEY FK_4317F81781C06096');
        $this->addSql('DROP INDEX IDX_4317F81781C06096 ON quest');
        $this->addSql('ALTER TABLE quest ADD skill VARCHAR(50) NOT NULL, CHANGE activity_id reward_coins INT NOT NULL');
    }
}
