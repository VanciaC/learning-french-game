<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261229090000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'La confirmation de l’adresse mail';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE `user` ADD email_confirmed_at DATETIME DEFAULT NULL');
        // Les comptes créés avant n'ont jamais reçu de lien : sans cette ligne, ils seraient bloqués dehors.
        $this->addSql('UPDATE `user` SET email_confirmed_at = NOW()');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE `user` DROP email_confirmed_at');
    }
}
