<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261224174500 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Boutons à l’unité, bocal à boutons, panier plus grand et cinq décorations';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE pattern ADD buttons INT DEFAULT 0 NOT NULL');
        $this->addSql("UPDATE pattern SET buttons = CASE code WHEN 'cushion' THEN 3 WHEN 'shirt' THEN 5 ELSE 4 END WHERE code IN ('cushion', 'cardigan', 'shirt', 'coat')");

        // Une planche devient cinq boutons : rien n'est perdu.
        $this->addSql("UPDATE user_material SET quantity = quantity * 5 WHERE material_id IN (SELECT id FROM material WHERE code = 'button')");
        $this->addSql("UPDATE material SET description = 'Compte trois à cinq boutons par vêtement.', price = 2 WHERE code = 'button'");

        $this->addSql("UPDATE item SET effect = 'Range 60 bobines', description = 'De quoi garder toutes tes couleurs de fil. Sans lui, tu gardes seulement quatre bobines.' WHERE code = 'basket'");
        $this->addSql("INSERT INTO item (code, category, name, effect, description, price) VALUES ('jar', 'tool', 'Bocal à boutons', 'Range 50 boutons', 'Un grand bocal en verre pour tous tes boutons. Sans lui, tu en gardes seulement cinq.', 180)");
        $this->addSql("INSERT INTO item (code, category, name, effect, description, price) VALUES ('radio', 'decor', 'Petite radio', 'Pour écouter du français', 'Elle grésille un peu, mais elle capte toutes les émissions.', 280)");
        $this->addSql("INSERT INTO item (code, category, name, effect, description, price) VALUES ('flowers', 'decor', 'Bouquet du marché', 'Il sent bon le printemps', 'Trois fleurs dans un vase, posées devant la fenêtre.', 150)");
        $this->addSql("INSERT INTO item (code, category, name, effect, description, price) VALUES ('painting', 'decor', 'Petit tableau', 'Un souvenir de vacances', 'Un coucher de soleil sur la mer, dans un cadre doré.', 390)");
        $this->addSql("INSERT INTO item (code, category, name, effect, description, price) VALUES ('books', 'decor', 'Pile de livres', 'Des romans à finir', 'Trois romans français, avec un marque-page dans chacun.', 200)");
        $this->addSql("INSERT INTO item (code, category, name, effect, description, price) VALUES ('tea', 'decor', 'Table à thé', 'Pour la pause', 'Une tasse bien chaude sur une petite table ronde.', 520)");
    }

    public function down(Schema $schema): void
    {
        $this->addSql("DELETE FROM user_item WHERE item_id IN (SELECT id FROM item WHERE code IN ('jar', 'radio', 'flowers', 'painting', 'books', 'tea'))");
        $this->addSql("DELETE FROM item WHERE code IN ('jar', 'radio', 'flowers', 'painting', 'books', 'tea')");
        $this->addSql("UPDATE item SET effect = 'Range 20 bobines', description = 'Assez de fil pour cinq vêtements. Sans lui, tu gardes seulement quatre bobines.' WHERE code = 'basket'");
        $this->addSql("UPDATE material SET description = 'Une planche suffit pour un vêtement.', price = 10 WHERE code = 'button'");
        $this->addSql("UPDATE user_material SET quantity = CEIL(quantity / 5) WHERE material_id IN (SELECT id FROM material WHERE code = 'button')");
        $this->addSql('ALTER TABLE pattern DROP buttons');
    }
}
