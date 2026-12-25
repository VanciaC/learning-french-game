<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261225170000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'La quête de la gazette se joue avec des exercices';
    }

    public function up(Schema $schema): void
    {
        // Deux documents et six questions prennent environ 15 minutes : les sous suivent le temps passé.
        $this->addSql("UPDATE activity SET minutes = 15 WHERE place = 'gazette'");
        $this->addSql(<<<'SQL'
            UPDATE quest q
            INNER JOIN activity a ON a.id = q.activity_id
            SET q.description = 'Croise deux documents en 6 questions.'
            WHERE a.place = 'gazette'
            SQL);
    }

    public function down(Schema $schema): void
    {
        $this->addSql("UPDATE activity SET minutes = 75 WHERE place = 'gazette'");
        $this->addSql(<<<'SQL'
            UPDATE quest q
            INNER JOIN activity a ON a.id = q.activity_id
            SET q.description = 'Rédige une synthèse de 220 à 240 mots.'
            WHERE a.place = 'gazette'
            SQL);
    }
}
