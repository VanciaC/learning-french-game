#!/usr/bin/env bash
# Vérifie une version de production toute neuve : la page, un compte, les quêtes, un mail.
# Pour la CI seulement, avec Mailpit sur le port 8025 : il crée un compte et se trompe exprès de mot de passe.
set -euo pipefail

url=${1:?Donne l’adresse à vérifier}
account='{"email":"essai@example.com","password":"motdepasse123"}'
wrong='{"email":"inconnue@example.com","password":"faux"}'

# expect <code attendu> <ce qu'on vérifie> <options de curl...>
expect() {
    local code=$1 label=$2 got
    shift 2
    got=$(curl -s -o /tmp/smoke-body -w '%{http_code}' "$@")
    if [ "$got" != "$code" ]; then
        echo "RATÉ : $label (attendu $code, reçu $got)" >&2
        head -c 500 /tmp/smoke-body >&2
        exit 1
    fi
    echo "ok : $label"
}

# post <code attendu> <ce qu'on vérifie> <route> <json>
post() {
    expect "$1" "$2" -H 'Content-Type: application/json' -d "$4" "$url$3"
}

expect 200 "la page d’accueil" "$url/"
expect 200 "une page de React" "$url/atelier"
expect 200 "un enregistrement de la radio" "$url/recordings/show-01.mp3"
expect 401 "l’API refuse une inconnue" "$url/api/me"

post 201 "l’inscription" /api/register "$account"
post 403 "pas de connexion sans confirmer l’adresse" /api/login "$account"

link=$(curl -sf http://127.0.0.1:8025/api/v1/message/latest | jq -r .Text | grep -o '/confirmer-mon-compte[^[:space:]]*')
expect 204 "le lien du mail confirme le compte" -X PUT -H 'Content-Type: application/json' -d "{\"link\":\"$link\"}" "$url/api/confirmation"

post 200 "la connexion" /api/login "$account"
token=$(jq -r .token /tmp/smoke-body)

expect 200 "les quêtes" -H "Authorization: Bearer $token" "$url/api/courses/fr-c1/quests"
quests=$(jq length /tmp/smoke-body)
[ "$quests" = 10 ] || { echo "RATÉ : $quests quêtes au lieu de 10" >&2; exit 1; }

post 202 "le mail du mot de passe oublié" /api/password-resets '{"email":"essai@example.com"}'

for _ in 1 2 3 4 5; do
    post 401 "un mauvais mot de passe" /api/login "$wrong"
done
post 429 "le sixième essai est bloqué" /api/login "$wrong"
