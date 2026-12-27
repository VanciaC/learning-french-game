# Learning French Game 🧶

**De fil en mots** : une application web pour préparer le **DALF C1** en s'amusant : quêtes, sous à gagner et mini-jeux autour de la couture et du tricot.

Projet personnel pour monter en compétence sur **Symfony** et **React**, de la création jusqu'au déploiement.

Documentation technique : [docs/](docs/README.md) (architecture, rôle de chaque classe, choix techniques).

## Stack

- **Back** : Symfony 7.4 LTS (API), PHP 8.4, Doctrine ORM
- **Front** : React + TypeScript, Vite, police [Jersey 20](https://fontsource.org/fonts/jersey-20) (licence OFL)
- **Base de données** : MySQL 8.4
- **Environnement** : Docker (Nginx + PHP-FPM, MySQL, Node, Mailpit)
- **Tests** : PHPUnit, Vitest + React Testing Library

## Structure

```
learning-french-game/
├── backend/            # API Symfony
├── frontend/           # App React (Vite)
├── docker/nginx/       # Config Nginx
├── scripts/            # Commandes utiles en développement
└── docker-compose.yaml
```

## Lancer le projet

Prérequis : Docker.

```bash
docker compose up -d --build
```

Créer `backend/.env.local` :

```
DATABASE_URL="mysql://app:app@db:3306/app?serverVersion=8.4&charset=utf8mb4"
```

Installer les dépendances et appliquer les migrations :

```bash
docker compose exec php composer install
docker compose exec php php bin/console doctrine:migrations:migrate
```

Charger les données de départ (parcours, activités, quêtes, outils, décorations, papiers peints, matières, modèles de couture et phrases d'exercice), nécessaires pour pouvoir s'inscrire. Attention : cette commande vide d'abord la base, comptes compris.

```bash
docker compose exec php php bin/console doctrine:fixtures:load
```

Sur une base qui existe déjà, mettre à jour les textes et les phrases d'exercice après les migrations, sans rien effacer d'autre. À relancer chaque fois qu'un fichier de `backend/data/` change :

```bash
docker compose exec php php bin/console app:exercises:import
```

Générer les clés JWT (non versionnées) :

```bash
docker compose exec php php bin/console lexik:jwt:generate-keypair
```

- Front : http://localhost:5173
- API : http://localhost:8000/api/hello
- Mails envoyés par le jeu : http://localhost:8025 (Mailpit, rien ne part pour de vrai)

## Remplir le stock pour tester la couture

**Efface tous les vêtements commencés**, puis donne à chaque compte 20 bobines, 5 coupons de chaque tissu et 10 boutons, dans toutes les couleurs. Les comptes, les sous et les outils restent. Le stock dépasse alors la place des rangements : il faut en vendre ou en utiliser avant de pouvoir racheter.

```bash
./scripts/refill-stock.sh
```

## Tests

```bash
docker compose exec php php bin/phpunit
docker compose exec front npm test -- --run
```

## Style du code

```bash
docker compose exec php composer lint       # vérifie le PHP
docker compose exec php composer lint:fix   # corrige le PHP
docker compose exec front npm run lint      # vérifie React
```

## Roadmap

- [x] Setup Symfony + React + Docker
- [x] Première route API consommée par le front
- [x] Entité Quest + fixtures
- [x] CI GitHub Actions : tests, lint et build
- [x] Authentification
  - [x] Inscription : entité User + route `POST /api/register`
  - [x] Connexion avec JWT : `POST /api/login` + route protégée `GET /api/me`
  - [x] Pages d'inscription et de connexion côté React
  - [x] Quêtes réservées aux joueuses connectées (API + React)
- [ ] Générer les types front depuis OpenAPI
- [x] Monnaie du jeu : les pelotes deviennent des sous
- [x] Parcours : entités Course, Activity et Enrollment + route `GET /api/courses/{code}/quests`
- [x] Terminer une quête et gagner ses sous, en jouant une série d'exercices
- [x] Village : carte cliquable, héroïne qui se déplace et quête de chaque lieu
- [x] Mercerie : acheter des outils avec ses sous, `GET /api/items` et `POST /api/items/{id}/buy`
- [x] Fils et tissus : quatorze couleurs, stock limité, `GET /api/materials` et `POST /api/materials/{id}/buy`
- [x] Atelier : décorer sa pièce, ranger ses outils et changer le papier peint, `/api/me/workshop` et `PATCH /api/me/items/{id}`
- [x] Confection : choisir un modèle, ses matières et ses couleurs, puis commencer un vêtement, `GET /api/patterns` et `POST /api/patterns/{id}/start`
- [x] Mini-jeux de couture : un par étape, `POST /api/me/creations/{id}/steps`
  - [x] Coupe, avec l'effet des ciseaux de tailleur
  - [x] Piqûre, avec l'effet de la machine à coudre
  - [x] Tricot, geste par geste, avec l'effet des aiguilles en bambou
  - [x] Broderie, avec l'effet du tambour à broder
  - [x] Boutons, avec l'effet de la jauge, et des boutons de quatorze couleurs à la mercerie
  - [x] Repassage, avec l'effet du fer à vapeur
  - [x] Tissage sur un métier, avec l'effet du rouet
- [x] Difficulté selon le tissu, le vêtement et l'outil, avec une jauge avant de jouer
- [x] Défauts visibles sur les vêtements quand une étape est ratée
- [x] Sept niveaux de qualité, du « Chef-d'œuvre » à la « Catastrophe », avec leur commentaire et leur effet
- [x] Nombre limité de vêtements en suspens : un, puis cinq avec l'étagère et le panier
- [x] Réserve : voir son stock, vendre à moitié prix ou jeter, `POST /api/materials/{id}/sell` et `/discard`
- [x] Atelier vivant : étagère remplie selon le stock, étagère, bocal et machine à coudre cliquables
- [x] Bocal à boutons, boutons comptés un par un, et achat en un clic de ce qui manque, `POST /api/patterns/{id}/supply`
- [x] Décorations et papiers peints en vente à la mercerie
- [x] Vente des vêtements à des clientes, avec un prix selon la qualité, et l'effet du mannequin, `POST /api/me/creations/{id}/sell`
- [x] Pont des connecteurs : 180 phrases à compléter, tirées par séries de 6, avec une correction et sa source, `POST /api/quests/{id}/series` et `POST /api/series/{id}/answers`
- [x] Marché aux mots : 300 mots à trouver, sur les thèmes du DALF, pour l’essai, et du français de tous les jours
- [x] Café des expressions : 315 expressions idiomatiques, à comprendre ou à compléter, avec leur registre
- [x] Bibliothèque : 41 textes, dont 11 vrais articles à la longueur du DALF, et un rayon de sept leçons
- [x] Gazette : 15 dossiers de trois articles, pour comprendre puis écrire une synthèse
- [x] Moulin à idées : 20 sujets d’essai à construire étape par étape, et 60 questions de raisonnement
- [x] Estrade : 220 questions pour préparer l’exposé et le débat, dont 40 à rédiger, avec un micro pour se réécouter
- [x] Radio du village : 50 extraits d’une vraie émission, de 1 min 30 à 3 min, et 3 vidéos, au rythme du DALF
- [x] Champ des révisions : les questions ratées dans tous les lieux reviennent, jusqu'à la bonne réponse
- [x] Académie : un examen blanc par jour, en 24 questions et un essai de 250 mots, noté sur 100 avec le barème du DALF C1
- [x] Vingt essais modèles, et la grille du DALF pour se noter soi-même
- [x] Questions ouvertes corrigées avec une grille, sans IA, `POST /api/series/{id}/claims`
- [x] Un habitant et une histoire pour chaque lieu d'exercices
- [x] Des exercices dans les dix lieux de français du village
- [x] Tutoriel : l'habitante qui accueille, et les quatre premières étapes, `GET /api/me/tutorial`
- [x] Trois séries payées par jour et par lieu : la première en entier, les autres à moitié
- [x] La tournée de huit lieux, puis la nuit sur tout le village pour s’entraîner sans limite, `GET /api/courses/{code}/day` et `POST /api/courses/{code}/day/end`
- [x] La sonnette de nuit de la mercerie : tissus, fils et boutons, 20 % plus cher, et une annonce avant la fermeture
- [x] Onglet « Vêtements » : une penderie, et un vêtement commencé peut être abandonné, matières perdues, `DELETE /api/me/creations/{id}`
- [x] Personnages qui parlent, corrections en fiches, sorties dans la barre du haut, horloges à l'heure locale
- [x] Sons : un air par lieu, des bruitages, et des réglages pour les baisser ou les couper
- [x] Des instruments et un accompagnement propres à chaque lieu
- [x] Un air pour l'écran titre, et des réglages de son propres à chaque joueuse
- [x] Tissage en rythme : chaque geste joue une note de la mélodie
- [x] Petites animations dans les décors
- [x] Personnage à créer à l'arrivée : prénom, coiffure, couleurs, écharpe et lunettes, `POST` et `PATCH /api/me/hero`
- [x] Habitants qui appellent la joueuse par son prénom, avec le bon accord
- [x] Carte : une étiquette par lieu, avec les séries qui restent
- [x] Page d'accueil « De fil en mots », de jour ou de nuit, et inscription avec confirmation du mot de passe
- [x] Mot de passe oublié : un lien par mail, valable une heure, `POST /api/password-resets` et `PUT /api/password`
- [x] Confirmation de l'adresse à l'inscription : un lien signé par mail, `PUT /api/confirmation`
- [x] Carnet : les 67 thèmes de français, sus, à reprendre ou à découvrir, `GET /api/courses/{code}/progress`
- [x] Un portrait de nuit pour chaque habitant, selon son lieu
- [ ] Correction des textes écrits par IA
- [x] Version de production : `./scripts/deploy.sh`, testée par la CI, et [son guide](docs/deploiement.md)
- [x] Cinq essais de connexion, puis cinq minutes d'attente
- [x] Mise en ligne, sur [uchi.de-fil-en-mots.wakaba.fr](https://uchi.de-fil-en-mots.wakaba.fr)
- [x] Mise en ligne automatique à chaque merge dans `main`, si la CI est verte
- [x] Jeu à installer comme une appli (PWA), avec un message sans Internet et une mise à jour qui attend un oui
- [x] Plein écran sur Android, et plus de rechargement quand on glisse vers le bas
- [x] Mots enregistrés : on sélectionne un mot ou une expression n'importe où, et le carnet le garde avec sa définition, `GET`, `POST`, `PATCH` et `DELETE /api/me/words`
- [x] Après une correction, le mot travaillé et les autres réponses se gardent en un geste, dans tous les lieux
- [x] Filtres du carnet : vocabulaire, expressions ou connecteurs, à revoir ou sus, et le lieu où le mot a été gardé
- [x] Sur téléphone, les longs textes se tournent page par page, et un onglet mène à la question sans défiler
- [x] Dictionnaire dans le jeu : 37 000 mots et 24 000 expressions, tirés du [Wiktionnaire](https://fr.wiktionary.org) (CC BY-SA 4.0)