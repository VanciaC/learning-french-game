# Mettre le jeu en ligne

Le jeu tourne sur un VPS, à côté d'une autre application. Ce guide explique comment l'installer, le mettre à jour, et pourquoi il est construit comme ça.

## Comment ça s'emboîte

```
navigateur ──HTTPS──▶ Caddy ──réseau « proxy »──▶ web (nginx + React) ──▶ php (Symfony) ──▶ db (MySQL)
                        │                          dans Docker, projet « defilenmots »
                        └──▶ l'autre application
```

Caddy est le serveur web de l'autre application, et le seul à écouter Internet. Il regarde le nom demandé, et envoie chaque visite à la bonne application. C'est aussi lui qui s'occupe du HTTPS. On appelle ça un **proxy inverse**.

Le jeu, lui, vit dans trois conteneurs :

| Conteneur | Rôle | Qui peut lui parler |
| --- | --- | --- |
| `web` | Sert les fichiers de React et les enregistrements, et passe `/api` à PHP | Caddy, par le réseau `proxy`, sous le nom `defilenmots` |
| `php` | Symfony, avec son code et ses dépendances dans l'image | `web` seulement |
| `db` | MySQL. Les données sont dans le volume `defilenmots_db_data` | `php` seulement |

**Pourquoi un réseau commun ?** Docker met chaque projet dans son propre réseau : par défaut, les deux applications ne se voient pas. Le réseau `proxy` est une porte entre elles, et seuls Caddy et `web` y sont branchés. La base du jeu reste hors de portée de l'autre application, et l'inverse aussi.

**Pourquoi aucun port ouvert ?** Un port publié par Docker est accessible depuis tout Internet, même quand un pare-feu comme ufw semble le bloquer ([documentation de Docker](https://docs.docker.com/engine/network/packet-filtering-firewalls/)). Ici, il faut passer par Caddy, donc par le HTTPS.

**Pourquoi le HTTPS est obligatoire ?** Sans lui, les mots de passe voyagent en clair. Et à l'estrade, le navigateur refuse le micro sur une page qui n'est pas sûre.

## Avant de commencer

- Un sous-domaine qui pointe vers le VPS : une entrée `A` dans la zone DNS, avec l'adresse IP du VPS.
- Docker et Git sur le VPS.
- Un compte Brevo, avec le domaine de l'expéditeur validé.

## La première mise en ligne

Récupérer le projet :

```bash
git clone https://github.com/VanciaC/learning-french-game.git defilenmots
cd defilenmots
```

Préparer les réglages, lisibles par soi seule :

```bash
cp .env.prod.example .env.prod
chmod 600 .env.prod
```

Remplir les trois secrets d'un coup :

```bash
for name in APP_SECRET DB_PASSWORD JWT_PASSPHRASE; do sed -i "s/^$name=$/$name=$(openssl rand -hex 32)/" .env.prod; done
```

Puis ouvrir le fichier avec `nano .env.prod`, vérifier `FRONT_URL`, et écrire les réglages de Brevo dans `MAILER_DSN` et `MAILER_FROM`.

Lancer :

```bash
./scripts/deploy.sh
```

Vérifier que les trois conteneurs tournent. `web` doit être « healthy » :

```bash
./scripts/compose-prod.sh ps
```

### Brancher Caddy

À faire une seule fois, dans **l'autre application**, et après la première mise en ligne du jeu : c'est elle qui crée le réseau `proxy`.

Dans son `Caddyfile`, ajouter le nom du jeu, en dehors des autres blocs :

```
uchi.de-fil-en-mots.wakaba.fr {
    reverse_proxy defilenmots:80
}
```

Dans son fichier Docker Compose, brancher le service de Caddy sur les deux réseaux, le sien et `proxy` :

```yaml
services:
  web:
    networks:
      - default
      - proxy

networks:
  proxy:
    name: proxy
    external: true
```

Au redémarrage, Caddy demande le certificat HTTPS tout seul, puis le renouvelle ([documentation de Caddy](https://caddyserver.com/docs/automatic-https)). Il faut que le sous-domaine pointe déjà vers le VPS. Caddy transmet aussi l'adresse de chaque visiteuse au jeu ([`reverse_proxy`](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy)).

### Les mails avec Brevo

L'identifiant et la clé sont dans Brevo, dans « SMTP et API », onglet « SMTP ». Il faut une **clé SMTP**, pas une clé API ([documentation de Brevo](https://developers.brevo.com/docs/smtp-integration)).

```
MAILER_DSN=smtp://IDENTIFIANT:CLE@smtp-relay.brevo.com:587
```

Dans cette adresse, le `@` sépare déjà l'identifiant du serveur. Celui de l'identifiant s'écrit donc `%40` : `moi@exemple.fr` devient `moi%40exemple.fr`.

L'expéditeur, `MAILER_FROM`, doit appartenir à un domaine validé dans Brevo. Sinon le mail est refusé, ou finit dans les indésirables.

Si les adresses IP inconnues sont bloquées dans le compte Brevo, il faut y autoriser celle du VPS ([aide de Brevo](https://help.brevo.com/hc/en-us/articles/5740111683858-Authorize-and-block-IP-addresses-for-API-and-SMTP-security)).

Pour envoyer un mail d'essai :

```bash
./scripts/compose-prod.sh exec php php bin/console mailer:test --from=atelier@wakaba.fr ton-adresse@exemple.fr
```

## Mettre à jour

Merger une PR dans `main` suffit : le jeu se met à jour tout seul, en quelques minutes. Voir [la mise en ligne automatique](#la-mise-en-ligne-automatique).

À la main, depuis le VPS, c'est aussi possible :

```bash
git pull && ./scripts/deploy.sh
```

Dans les deux cas, `deploy.sh` fait toujours la même chose, la première fois comme les suivantes :

1. **Construire les images.** Le jeu en ligne continue de tourner pendant ce temps. Si la construction échoue, rien n'a changé.
2. **Copier la base** dans `backups/`.
3. **Créer les clés JWT** si elles n'existent pas encore, puis jouer les nouvelles migrations.
4. **`app:game:install`** : ajouter ce qui manque au jeu, et mettre à jour les exercices.
5. **Remplacer les conteneurs**, et attendre que le jeu réponde.

Le jeu est coupé quelques secondes à la dernière étape. Pour deux joueuses, ça suffit. Un grand site garderait l'ancienne version ouverte en attendant la nouvelle.

## La mise en ligne automatique

```
merge dans main ──▶ CI (tests + mise en ligne d'essai) ──verte──▶ Deploy ──SSH──▶ deploy-commit.sh ──▶ deploy.sh
                              sur GitHub                          sur GitHub                    sur le VPS
```

| Morceau | Ce qu'il fait |
| --- | --- |
| `.github/workflows/deploy.yml` | Attend la fin de la CI sur `main`. Si elle est verte, se connecte au VPS et lui envoie le numéro du commit |
| Une clé SSH réservée à ça | GitHub a la partie privée, dans ses secrets. Le VPS a la partie publique, dans `~/.ssh/authorized_keys` |
| `scripts/deploy-commit.sh` | Vérifie que ce commit est bien dans `main`, avance le code jusqu'à lui, puis lance `deploy.sh` |

**La clé ne sait faire qu'une chose.** Dans `authorized_keys`, elle est précédée de `restrict,command="…/deploy-commit.sh"`. Quoi que GitHub demande, le VPS lance ce script et rien d'autre ([manuel d'OpenSSH](https://man.openbsd.org/sshd#AUTHORIZED_KEYS_FILE_FORMAT)). Une clé volée permettrait donc seulement de remettre en ligne ce qui est déjà dans `main`.

**Une PR ne met jamais rien en ligne.** Le dépôt est public : n'importe qui peut proposer du code. `deploy.yml` ne réagit qu'à un `push` sur `main`, donc à un merge.

**Si la CI est rouge, rien ne bouge.** Le jeu en ligne reste à la version d'avant. Pareil si la construction échoue sur le VPS.

### Les réglages, à faire une fois

Sur le VPS, créer la clé, et l'autoriser pour ce seul script :

```bash
ssh-keygen -t ed25519 -N "" -C github-defilenmots -f ~/github-defilenmots
printf '\nrestrict,command="%s/defilenmots/scripts/deploy-commit.sh" %s\n' "$HOME" "$(cat ~/github-defilenmots.pub)" >> ~/.ssh/authorized_keys
```

Sur GitHub, dans **Settings → Environments**, créer `production`, le limiter à la branche `main`, et y ajouter trois secrets :

| Secret | Valeur |
| --- | --- |
| `DEPLOY_HOST` | L'adresse IP du VPS |
| `DEPLOY_SSH_KEY` | Tout le contenu de `~/github-defilenmots`, première et dernière lignes comprises |
| `DEPLOY_KNOWN_HOSTS` | Ce qu'affiche `ssh-keyscan -t ed25519 IP-DU-VPS`. GitHub s'en sert pour vérifier qu'il parle au bon serveur |

Puis effacer la clé privée du VPS, qui n'en a pas besoin : `rm ~/github-defilenmots`.

## Sauvegarder

`deploy.sh` copie la base à chaque mise à jour. Pour une copie chaque nuit à 4 h 30, ouvrir `crontab -e` et ajouter, avec le bon chemin :

```
30 4 * * * /home/ubuntu/defilenmots/scripts/backup.sh
```

Les copies des 14 derniers jours sont gardées. Elles restent sur le VPS : si le disque meurt, elles meurent avec lui. De temps en temps, il faut en rapatrier une.

Remettre une copie en place **remplace tout ce qui a été joué depuis** :

```bash
gunzip -c backups/LA-COPIE.sql.gz | ./scripts/compose-prod.sh exec -T db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -uapp app'
```

## Quand quelque chose ne va pas

| Ce que je vois | Où regarder |
| --- | --- |
| « 502 Bad Gateway », ou une page vide | `./scripts/compose-prod.sh ps`, puis `./scripts/compose-prod.sh logs web php` |
| Une erreur dans le jeu | `./scripts/compose-prod.sh logs --tail 100 php` |
| « Le mail n'est pas parti » | `mailer:test`, plus haut : il affiche la réponse de Brevo |
| Le navigateur dit que la page n'est pas sûre | Les journaux de Caddy : le sous-domaine ne pointe peut-être pas encore vers le VPS |

**À ne jamais lancer en ligne** : `doctrine:fixtures:load`, qui vide la base, et `docker compose down -v`, qui efface les données et les clés. La première n'est d'ailleurs pas installée en production.

## Pourquoi c'est construit comme ça

**Deux fichiers Docker Compose.** En développement, le code est dans un dossier partagé, pour voir un changement tout de suite. En production, il est copié **dans** l'image : ce qui tourne est exactement ce qui a été construit, et rien ne change sans qu'on le demande.

**Une construction en plusieurs étapes.** Node sert à fabriquer la page, mais plus à la montrer. `docker/web/Dockerfile` a donc deux étapes : la première construit, la seconde ne garde que le résultat ([multi-stage builds](https://docs.docker.com/build/building/multi-stage/)). L'image est plus légère, et elle ne contient pas les outils dont un pirate pourrait se servir. `backend/Dockerfile` suit la même idée : `base` est commune, `dev` et `prod` partent d'elle.

**Un seul script.** Une mise en ligne faite à la main finit par oublier une étape. Le script est aussi lancé par la CI, sur une machine vide, à chaque PR : on sait qu'il marche avant de toucher au vrai serveur.

**Les réglages hors du code.** Le même code tourne partout, seules les variables changent. Les secrets sont dans `.env.prod`, que Git ignore. Chaque machine a les siens : ceux de `backend/.env` sont publics, et ne servent qu'au développement.

**Installer sans effacer.** `GameInstaller` cherche chaque élément, et ne le crée que s'il manque. On peut donc le relancer sans crainte. Le mot pour ça est **idempotent** : le faire deux fois donne le même résultat que le faire une fois.
