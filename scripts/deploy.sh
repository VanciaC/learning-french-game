#!/usr/bin/env bash
# Met en ligne la version qui est dans ce dossier. Sert à la première fois comme aux suivantes.
set -euo pipefail
cd "$(dirname "$0")/.."

compose=./scripts/compose-prod.sh
console="$compose run --rm -T php php bin/console"

docker network inspect proxy > /dev/null 2>&1 || docker network create proxy > /dev/null

echo "== Construire les images"
$compose build

echo "== Démarrer la base, et en garder une copie"
$compose up -d --wait db
./scripts/backup.sh

echo "== Préparer les clés et la base"
$console lexik:jwt:generate-keypair --skip-if-exists
$console doctrine:migrations:migrate --no-interaction --allow-no-migration
$console app:game:install

echo "== Lancer la nouvelle version"
$compose up -d --wait --remove-orphans
# Les anciennes images du jeu, et seulement celles du jeu.
docker image prune -f --filter label=com.docker.compose.project=defilenmots > /dev/null

echo "Le jeu tourne."
