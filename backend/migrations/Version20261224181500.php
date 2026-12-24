<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261224181500 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Cinq papiers peints en vente à la mercerie';
    }

    public function up(Schema $schema): void
    {
        $this->addSql("INSERT INTO item (code, category, name, effect, description, price) VALUES ('sky', 'wallpaper', 'Ciel', 'De petits nuages partout', 'Un ciel tout doux, même quand il pleut sur le village.', 160)");
        $this->addSql("INSERT INTO item (code, category, name, effect, description, price) VALUES ('lavender', 'wallpaper', 'Lavande', 'À petits pois', 'Un mauve léger, semé de petits pois clairs.', 160)");
        $this->addSql("INSERT INTO item (code, category, name, effect, description, price) VALUES ('mustard', 'wallpaper', 'Rayures moutarde', 'Chaud et lumineux', 'De larges rayures dorées, comme dans les vieilles maisons.', 190)");
        $this->addSql("INSERT INTO item (code, category, name, effect, description, price) VALUES ('peach', 'wallpaper', 'Fleurs pêche', 'Un air de campagne', 'De petites fleurs rouges sur un fond couleur pêche.', 220)");
        $this->addSql("INSERT INTO item (code, category, name, effect, description, price) VALUES ('night', 'wallpaper', 'Nuit étoilée', 'Pour coudre très tard', 'Un bleu profond et des étoiles qui ne s’éteignent jamais.', 260)");

        // Ils étaient gratuits jusqu'ici : celui qui est déjà au mur est offert.
        $this->addSql("INSERT INTO user_item (user_id, item_id, price_paid, bought_at, placed) SELECT u.id, i.id, 0, NOW(), 1 FROM user u INNER JOIN item i ON i.code = u.wallpaper WHERE i.category = 'wallpaper'");
    }

    public function down(Schema $schema): void
    {
        $this->addSql("DELETE FROM user_item WHERE item_id IN (SELECT id FROM item WHERE category = 'wallpaper')");
        $this->addSql("DELETE FROM item WHERE category = 'wallpaper'");
    }
}
