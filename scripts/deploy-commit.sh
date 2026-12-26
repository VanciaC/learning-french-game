#!/usr/bin/env bash
# Met en ligne un commit de main. C'est la seule chose que la clé SSH de GitHub a le droit de lancer.
set -euo pipefail
cd "$(dirname "$0")/.."

# Une seule mise en ligne à la fois.
exec 9> /tmp/defilenmots-deploy.lock
if ! flock -n 9; then
    echo "Une mise en ligne est déjà en cours." >&2
    exit 1
fi

# Le commit envoyé par GitHub. SSH le range ici au lieu de l'exécuter.
commit=${SSH_ORIGINAL_COMMAND:-}
if [[ ! $commit =~ ^[0-9a-f]{40}$ ]]; then
    echo "Ce n'est pas un commit : $commit" >&2
    exit 1
fi

git fetch --quiet origin main
if ! git merge-base --is-ancestor "$commit" origin/main; then
    echo "Le commit $commit n'est pas dans main." >&2
    exit 1
fi

# Deux merges de suite : si le plus récent est déjà passé, on ne revient pas en arrière.
if [ "$(git rev-parse HEAD)" != "$commit" ] && git merge-base --is-ancestor "$commit" HEAD; then
    echo "Une version plus récente est déjà en ligne."
    exit 0
fi

# Échoue si quelqu'un a modifié le code sur le VPS, au lieu d'écraser son travail.
git merge --ff-only --quiet "$commit"

exec ./scripts/deploy.sh
