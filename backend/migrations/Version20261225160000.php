<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261225160000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Ajoute les textes à lire et ouvre la quête de la bibliothèque';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE document (id INT AUTO_INCREMENT NOT NULL, paragraphs JSON NOT NULL, title VARCHAR(150) NOT NULL, genre VARCHAR(50) NOT NULL, code VARCHAR(50) NOT NULL, UNIQUE INDEX UNIQ_D8698A7677153098 (code), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE exercise ADD document_id INT DEFAULT NULL');
        $this->addSql('ALTER TABLE exercise ADD CONSTRAINT FK_AEDAD51CC33F7837 FOREIGN KEY (document_id) REFERENCES document (id)');
        $this->addSql('CREATE INDEX IDX_AEDAD51CC33F7837 ON exercise (document_id)');
        // Un texte et six questions prennent environ 15 minutes : les sous suivent le temps passé.
        $this->addSql("UPDATE activity SET minutes = 15 WHERE place = 'library'");
        $this->addSql(<<<'SQL'
            INSERT INTO quest (activity_id, title, description)
            SELECT a.id, 'Lire entre les lignes', 'Lis un texte et réponds à 6 questions.'
            FROM activity a
            INNER JOIN course c ON c.id = a.course_id
            WHERE c.code = 'fr-c1' AND a.place = 'library'
            AND NOT EXISTS (SELECT 1 FROM quest q WHERE q.activity_id = a.id)
            SQL);
    }

    public function down(Schema $schema): void
    {
        // La quête peut déjà avoir des séries jouées : on ne les efface pas.
        $this->throwIrreversibleMigrationException();
    }
}
