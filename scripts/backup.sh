#!/usr/bin/env bash
# Copie la base de production dans backups/, et garde les 14 dernières copies.
set -euo pipefail
cd "$(dirname "$0")/.."

umask 077
mkdir -p backups
file="backups/$(date +%Y-%m-%d-%H%M%S).sql.gz"

# Un nom provisoire : une copie coupée au milieu ne doit pas passer pour une bonne.
./scripts/compose-prod.sh exec -T db sh -c \
    'MYSQL_PWD="$MYSQL_PASSWORD" mysqldump --single-transaction --no-tablespaces -uapp app' \
    | gzip > "$file.tmp"
mv "$file.tmp" "$file"

ls -1t backups/*.sql.gz | tail -n +15 | xargs -r rm --
echo "Base copiée dans $file"
