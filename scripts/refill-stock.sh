#!/usr/bin/env bash
# Remet la couture à zéro pour retester. Base locale de développement seulement.
# Efface TOUS les vêtements commencés, puis donne à chaque compte 20 bobines,
# 5 coupons de chaque tissu et 10 boutons, dans toutes les couleurs.
# Les comptes, les sous et les outils ne changent pas.
# Les couleurs sont celles de backend/src/Enum/Color.php.
set -euo pipefail
cd "$(dirname "$0")/.."

docker compose exec -T -e MYSQL_PWD=app db mysql -uapp app <<'SQL'
START TRANSACTION;

DELETE FROM creation;
DELETE FROM user_material;

INSERT INTO user_material (user_id, material_id, color, quantity)
SELECT u.id, m.id, c.color, CASE m.type WHEN 'thread' THEN 20 WHEN 'button' THEN 10 ELSE 5 END
FROM user u
CROSS JOIN material m
CROSS JOIN (VALUES
    ROW('white'), ROW('cream'), ROW('mustard'), ROW('coral'), ROW('cherry'),
    ROW('pink'), ROW('raspberry'), ROW('plum'), ROW('lavender'), ROW('sky-blue'),
    ROW('night-blue'), ROW('sage'), ROW('fir'), ROW('black')
) AS c (color);

COMMIT;
SQL

echo "C'est fait : vêtements effacés, fil, tissus et boutons remis en stock."
