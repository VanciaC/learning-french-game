<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261225180000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Ouvre la quête du moulin à idées';
    }

    public function up(Schema $schema): void
    {
        // Six questions courtes prennent environ 10 minutes : les sous suivent le temps passé.
        $this->addSql("UPDATE activity SET minutes = 10 WHERE place = 'mill'");
        // Sur une base vide, rien ne correspond : ce sont les fixtures qui créent la quête.
        $this->addSql(<<<'SQL'
            INSERT INTO quest (activity_id, title, description)
            SELECT a.id, 'Moudre ses arguments', 'Affûte ton essai en 6 questions.'
            FROM activity a
            INNER JOIN course c ON c.id = a.course_id
            WHERE c.code = 'fr-c1' AND a.place = 'mill'
            AND NOT EXISTS (SELECT 1 FROM quest q WHERE q.activity_id = a.id)
            SQL);
    }

    public function down(Schema $schema): void
    {
        // La quête peut déjà avoir des séries jouées : on ne les efface pas.
        $this->throwIrreversibleMigrationException();
    }
}
