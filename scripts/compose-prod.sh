#!/usr/bin/env bash
# docker compose, avec les fichiers de la production. Exemple : ./scripts/compose-prod.sh logs php
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -f .env.prod ]; then
    echo "Il manque .env.prod. Copie .env.prod.example, puis remplis-le." >&2
    exit 1
fi

exec docker compose --env-file .env.prod -f docker-compose.prod.yaml "$@"
