<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261225111318 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Ajoute les exercices, les séries et les réponses';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE exercise (id INT AUTO_INCREMENT NOT NULL, sentence LONGTEXT NOT NULL, answer VARCHAR(100) NOT NULL, distractors JSON NOT NULL, explanation LONGTEXT NOT NULL, code VARCHAR(50) NOT NULL, quest_id INT NOT NULL, UNIQUE INDEX UNIQ_AEDAD51C77153098 (code), INDEX IDX_AEDAD51C209E9EF4 (quest_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE series (id INT AUTO_INCREMENT NOT NULL, started_at DATETIME NOT NULL, finished_at DATETIME DEFAULT NULL, coins_earned INT DEFAULT NULL, user_id INT NOT NULL, quest_id INT NOT NULL, INDEX IDX_3A10012DA76ED395 (user_id), INDEX IDX_3A10012D209E9EF4 (quest_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE series_exercise (id INT AUTO_INCREMENT NOT NULL, answer VARCHAR(100) DEFAULT NULL, correct TINYINT DEFAULT NULL, position INT NOT NULL, is_new TINYINT NOT NULL, series_id INT NOT NULL, exercise_id INT NOT NULL, UNIQUE INDEX UNIQ_SERIES_EXERCISE (series_id, exercise_id), INDEX IDX_FD314D135278319C (series_id), INDEX IDX_FD314D13E934951A (exercise_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE exercise ADD CONSTRAINT FK_AEDAD51C209E9EF4 FOREIGN KEY (quest_id) REFERENCES quest (id)');
        $this->addSql('ALTER TABLE series ADD CONSTRAINT FK_3A10012DA76ED395 FOREIGN KEY (user_id) REFERENCES user (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE series ADD CONSTRAINT FK_3A10012D209E9EF4 FOREIGN KEY (quest_id) REFERENCES quest (id)');
        $this->addSql('ALTER TABLE series_exercise ADD CONSTRAINT FK_FD314D135278319C FOREIGN KEY (series_id) REFERENCES series (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE series_exercise ADD CONSTRAINT FK_FD314D13E934951A FOREIGN KEY (exercise_id) REFERENCES exercise (id)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE exercise DROP FOREIGN KEY FK_AEDAD51C209E9EF4');
        $this->addSql('ALTER TABLE series DROP FOREIGN KEY FK_3A10012DA76ED395');
        $this->addSql('ALTER TABLE series DROP FOREIGN KEY FK_3A10012D209E9EF4');
        $this->addSql('ALTER TABLE series_exercise DROP FOREIGN KEY FK_FD314D135278319C');
        $this->addSql('ALTER TABLE series_exercise DROP FOREIGN KEY FK_FD314D13E934951A');
        $this->addSql('DROP TABLE exercise');
        $this->addSql('DROP TABLE series');
        $this->addSql('DROP TABLE series_exercise');
    }
}
