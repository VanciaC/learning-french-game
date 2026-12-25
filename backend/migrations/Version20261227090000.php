<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261227090000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Retient quand la nuit est tombée sur le village, et le tarif de chaque série finie';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE user ADD night_fell_at DATETIME DEFAULT NULL');
        $this->addSql('ALTER TABLE series ADD pay_rate INT DEFAULT NULL');
        $this->addSql('UPDATE series SET pay_rate = IF(coins_earned > 0, 100, 0) WHERE finished_at IS NOT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE series DROP pay_rate');
        $this->addSql('ALTER TABLE user DROP night_fell_at');
    }
}
