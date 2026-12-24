<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261224210000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Vente des vêtements : valeur des matières, date et prix de vente';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE creation ADD sold_at DATETIME DEFAULT NULL, ADD sold_price INT DEFAULT NULL, ADD materials_value INT DEFAULT 0 NOT NULL');

        // Les vêtements déjà cousus prennent la valeur de leurs matières au prix d'aujourd'hui.
        $this->addSql("UPDATE creation c
            INNER JOIN pattern p ON p.id = c.pattern_id
            INNER JOIN material f ON f.id = c.fabric_id
            INNER JOIN material t ON t.code = 'thread'
            INNER JOIN material b ON b.code = 'button'
            SET c.materials_value = f.price * IF(c.accent_color IS NULL, 1, 2)
                + t.price * (p.spools + f.extra_spools)
                + b.price * IF(c.button_color IS NULL, 0, p.buttons)");
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE creation DROP sold_at, DROP sold_price, DROP materials_value');
    }
}
