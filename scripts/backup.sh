#!/usr/bin/env bash
# Copie la base de production dans backups/, et garde celles des 14 derniers jours.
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

find backups -name '*.sql.gz' -mtime +14 -delete
echo "Base copiée dans $file"
