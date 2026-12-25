<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261225190000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Adapte la quête de l’estrade à une série de 6 questions';
    }

    public function up(Schema $schema): void
    {
        // Six questions courtes prennent environ 10 minutes : les sous suivent le temps passé.
        $this->addSql("UPDATE activity SET minutes = 10 WHERE place = 'stage'");
        $this->addSql("UPDATE quest q INNER JOIN activity a ON a.id = q.activity_id SET q.description = 'Gagne le public en 6 questions.' WHERE a.place = 'stage'");
    }

    public function down(Schema $schema): void
    {
        $this->addSql("UPDATE activity SET minutes = 60 WHERE place = 'stage'");
        $this->addSql("UPDATE quest q INNER JOIN activity a ON a.id = q.activity_id SET q.description = 'Prépare un plan pour un exposé de 10 minutes.' WHERE a.place = 'stage'");
    }
}
