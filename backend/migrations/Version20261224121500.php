<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261224121500 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Ajoute les boutons à la mercerie et leur couleur à chaque vêtement';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE creation ADD button_color VARCHAR(20) DEFAULT NULL');
        $this->addSql("INSERT INTO material (code, type, name, description, price) VALUES ('button', 'button', 'Boutons', 'Une planche suffit pour un vêtement.', 10)");
    }

    public function down(Schema $schema): void
    {
        $this->addSql("DELETE FROM user_material WHERE material_id IN (SELECT id FROM material WHERE code = 'button')");
        $this->addSql("DELETE FROM material WHERE code = 'button'");
        $this->addSql('ALTER TABLE creation DROP button_color');
    }
}
