<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261223173530 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE material (id INT AUTO_INCREMENT NOT NULL, code VARCHAR(20) NOT NULL, type VARCHAR(20) NOT NULL, name VARCHAR(100) NOT NULL, description VARCHAR(255) NOT NULL, price INT NOT NULL, required_item_id INT DEFAULT NULL, half_price_item_id INT DEFAULT NULL, UNIQUE INDEX UNIQ_MATERIAL_CODE (code), INDEX IDX_7CBE7595338E759E (required_item_id), INDEX IDX_7CBE75959AC759E9 (half_price_item_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE user_material (id INT AUTO_INCREMENT NOT NULL, quantity INT NOT NULL, color VARCHAR(20) NOT NULL, user_id INT NOT NULL, material_id INT NOT NULL, UNIQUE INDEX UNIQ_USER_MATERIAL_COLOR (user_id, material_id, color), INDEX IDX_9C339195A76ED395 (user_id), INDEX IDX_9C339195E308AC6F (material_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE material ADD CONSTRAINT FK_7CBE7595338E759E FOREIGN KEY (required_item_id) REFERENCES item (id)');
        $this->addSql('ALTER TABLE material ADD CONSTRAINT FK_7CBE75959AC759E9 FOREIGN KEY (half_price_item_id) REFERENCES item (id)');
        $this->addSql('ALTER TABLE user_material ADD CONSTRAINT FK_9C339195A76ED395 FOREIGN KEY (user_id) REFERENCES user (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE user_material ADD CONSTRAINT FK_9C339195E308AC6F FOREIGN KEY (material_id) REFERENCES material (id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE material DROP FOREIGN KEY FK_7CBE7595338E759E');
        $this->addSql('ALTER TABLE material DROP FOREIGN KEY FK_7CBE75959AC759E9');
        $this->addSql('ALTER TABLE user_material DROP FOREIGN KEY FK_9C339195A76ED395');
        $this->addSql('ALTER TABLE user_material DROP FOREIGN KEY FK_9C339195E308AC6F');
        $this->addSql('DROP TABLE material');
        $this->addSql('DROP TABLE user_material');
    }
}
