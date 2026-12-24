<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261224081756 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Ajoute les modèles de couture, les vêtements commencés et les bobines en plus par tissu';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE creation (id INT AUTO_INCREMENT NOT NULL, started_at DATETIME NOT NULL, color VARCHAR(20) NOT NULL, accent_color VARCHAR(20) DEFAULT NULL, thread_color VARCHAR(20) NOT NULL, user_id INT NOT NULL, pattern_id INT NOT NULL, fabric_id INT NOT NULL, INDEX IDX_57EE8574A76ED395 (user_id), INDEX IDX_57EE8574F734A20F (pattern_id), INDEX IDX_57EE8574AB43EC50 (fabric_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE pattern (id INT AUTO_INCREMENT NOT NULL, code VARCHAR(20) NOT NULL, name VARCHAR(100) NOT NULL, spools INT NOT NULL, steps JSON NOT NULL, required_item_id INT DEFAULT NULL, UNIQUE INDEX UNIQ_PATTERN_CODE (code), INDEX IDX_A3BCFC8E338E759E (required_item_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE creation ADD CONSTRAINT FK_57EE8574A76ED395 FOREIGN KEY (user_id) REFERENCES user (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE creation ADD CONSTRAINT FK_57EE8574F734A20F FOREIGN KEY (pattern_id) REFERENCES pattern (id)');
        $this->addSql('ALTER TABLE creation ADD CONSTRAINT FK_57EE8574AB43EC50 FOREIGN KEY (fabric_id) REFERENCES material (id)');
        $this->addSql('ALTER TABLE pattern ADD CONSTRAINT FK_A3BCFC8E338E759E FOREIGN KEY (required_item_id) REFERENCES item (id)');
        $this->addSql('ALTER TABLE material ADD extra_spools INT DEFAULT 0 NOT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE creation DROP FOREIGN KEY FK_57EE8574A76ED395');
        $this->addSql('ALTER TABLE creation DROP FOREIGN KEY FK_57EE8574F734A20F');
        $this->addSql('ALTER TABLE creation DROP FOREIGN KEY FK_57EE8574AB43EC50');
        $this->addSql('ALTER TABLE pattern DROP FOREIGN KEY FK_A3BCFC8E338E759E');
        $this->addSql('DROP TABLE creation');
        $this->addSql('DROP TABLE pattern');
        $this->addSql('ALTER TABLE material DROP extra_spools');
    }
}
