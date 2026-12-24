<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261224160500 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Le rouet aide aussi au tissage : son texte à la mercerie le dit';
    }

    public function up(Schema $schema): void
    {
        $this->addSql("UPDATE item SET effect = 'Tissage plus facile', description = 'Ton fil est plus régulier, donc le tissage pardonne plus. Et tu files ta laine : le mérinos coûte moitié moins.' WHERE code = 'wheel'");
    }

    public function down(Schema $schema): void
    {
        $this->addSql("UPDATE item SET effect = 'Mérinos à moitié prix', description = 'Tu files ta laine toi-même : le mérinos coûte moitié moins.' WHERE code = 'wheel'");
    }
}
