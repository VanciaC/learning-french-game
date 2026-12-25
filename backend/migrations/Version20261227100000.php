<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261227100000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Laisse la place d’un essai entier dans les réponses, et l’annonce à l’académie';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE exercise CHANGE answer answer LONGTEXT NOT NULL');
        $this->addSql('ALTER TABLE series_exercise CHANGE answer answer LONGTEXT DEFAULT NULL');
        $this->addSql(<<<'SQL'
            UPDATE quest q
            INNER JOIN activity a ON a.id = q.activity_id
            SET q.description = 'Passe les quatre épreuves du DALF, essai compris.'
            WHERE a.place = 'academy'
            SQL);
    }

    public function down(Schema $schema): void
    {
        // Un essai déjà écrit ne tiendrait plus dans l'ancienne colonne : on ne le coupe pas.
        $this->throwIrreversibleMigrationException();
    }
}
