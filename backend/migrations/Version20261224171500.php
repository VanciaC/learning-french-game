<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261224171500 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'L’étagère range 30 tissus : son texte à la mercerie le dit';
    }

    public function up(Schema $schema): void
    {
        $this->addSql("UPDATE item SET effect = 'Range 30 tissus', description = 'De la place pour toutes tes envies de couleurs. Elle débloque aussi la soie, qui se vend le plus cher.' WHERE code = 'shelf'");
    }

    public function down(Schema $schema): void
    {
        $this->addSql("UPDATE item SET effect = 'Range 10 tissus', description = 'Assez de tissu pour cinq vêtements. Elle débloque aussi la soie, qui se vend le plus cher.' WHERE code = 'shelf'");
    }
}
