<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261225200000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Ouvre la quête de la radio';
    }

    public function up(Schema $schema): void
    {
        // Une écoute et six questions prennent environ 15 minutes : les sous suivent le temps passé.
        $this->addSql("UPDATE activity SET minutes = 15 WHERE place = 'radio'");
        // Sur une base vide, rien ne correspond : ce sont les fixtures qui créent la quête.
        $this->addSql(<<<'SQL'
            INSERT INTO quest (activity_id, title, description)
            SELECT a.id, 'Les bobines perdues', 'Écoute une émission et réponds à 6 questions.'
            FROM activity a
            INNER JOIN course c ON c.id = a.course_id
            WHERE c.code = 'fr-c1' AND a.place = 'radio'
            AND NOT EXISTS (SELECT 1 FROM quest q WHERE q.activity_id = a.id)
            SQL);
    }

    public function down(Schema $schema): void
    {
        // La quête peut déjà avoir des séries jouées : on ne les efface pas.
        $this->throwIrreversibleMigrationException();
    }
}
