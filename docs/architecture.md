# Architecture

## Vue d'ensemble

L'application est coupée en deux :

- **le front** (`frontend/`), en React : il affiche les pages et réagit aux clics ;
- **le back** (`backend/`), en Symfony : c'est une API, elle reçoit des requêtes et répond en JSON.

Le front ne parle jamais à la base de données. Il passe toujours par l'API, et c'est l'API qui décide de ce qui est permis.

```mermaid
flowchart LR
    N["Navigateur"] -->|"localhost:5173"| F["front<br/>Vite + React"]
    F -->|"/api (proxy)"| W["nginx"]
    W -->|"FastCGI, port 9000"| P["php<br/>Symfony"]
    P -->|"Doctrine"| D[("db<br/>MySQL")]
```

### Les conteneurs Docker

Ils sont décrits dans `docker-compose.yaml`.

| Conteneur | Rôle | Port sur le PC |
| --- | --- | --- |
| `front` | Serveur de développement Vite, qui sert React | 5173 |
| `nginx` | Serveur web : reçoit les requêtes HTTP et les passe à PHP | 8000 |
| `php` | Exécute Symfony avec PHP-FPM | aucun |
| `mailpit` | Attrape les mails envoyés par le jeu, pour les lire sans rien envoyer pour de vrai | 8025 |
| `db` | Base MySQL. Ses données restent dans le volume `db_data` | 3306 |

### Le proxy Vite

React appelle `/api/...` sans préciser de serveur. Dans `frontend/vite.config.ts`, un proxy envoie tout ce qui commence par `/api` vers `nginx`.

Pour le navigateur, tout vient donc de `localhost:5173`. Cela évite les blocages CORS, c'est-à-dire la protection du navigateur contre les appels vers un autre site.

Ce proxy n'existe qu'en développement. En production, c'est nginx qui sert React et passe `/api` à PHP : voir [deploiement.md](deploiement.md).

## Où se range le code

### Back : `backend/src`

```
backend/src/
├── Controller/     Reçoit la requête HTTP, renvoie la réponse. Pas de règle métier ici.
├── Service/        Les règles du jeu : inscrire, confirmer une adresse, changer un mot de passe oublié, tirer une série d'exercices et la payer, acheter ou vendre une matière, préparer, commencer et vendre un vêtement.
├── Entity/         Les objets enregistrés en base.
├── Repository/     Les requêtes vers la base.
├── Dto/            La forme des données qui entrent et qui sortent.
├── ValueObject/    Les petits objets de calcul, jamais enregistrés : un vêtement prévu, une ligne de la liste de courses, le contenu d'un exercice.
├── Enum/           Les listes de valeurs fixes (lieux, difficultés, couleurs, types de matière, étapes de couture).
├── Exception/      Les refus prévus (email déjà pris, lien périmé, série pas finie, phrase déjà corrigée, mauvaise étape, établi plein, pas de cliente, pas assez de sous ou de matières).
├── EventListener/  Ce qui réagit à un événement de Symfony : un refus de connexion.
├── Security/       Qui a le droit de se connecter.
├── Command/        Les commandes à lancer dans le terminal : installer le jeu, importer les exercices.
└── DataFixtures/   Les données de départ.
```

À côté : `backend/templates/emails/` contient le texte des mails, `backend/migrations/` contient l'historique des changements de la base, `backend/data/exercises/` les phrases d'exercice, `backend/data/documents/` les textes à lire, et `backend/tests/` les tests.

### Front : `frontend/src`

```
frontend/src/
├── main.tsx        Point d'entrée : branche le routeur, l'authentification et le son.
├── App.tsx         Le menu et les routes.
├── api/            Les appels à l'API. Les composants n'utilisent jamais fetch directement.
├── auth/           Qui est connectée, et quelles pages sont protégées.
├── pages/          Les pages : le village, les exercices, la mercerie, l'atelier, le mini-jeu, l'accueil, la connexion, l'inscription et le mot de passe oublié.
├── components/     Les morceaux d'écran : la carte, la boîte de dialogue, les exercices, la boutique, l'atelier, la couture, les sous.
├── exercises/      Ce qui change d'un lieu d'exercices à l'autre : l'habitant, l'histoire, les règles, le décor.
├── village/        Tout ce qui décrit le village : les lieux, l'itinéraire, la marche.
├── shop/           Les outils (image et place), les couleurs, le calcul du stock.
├── workshop/       Les meubles de l'atelier (image et place), les papiers peints, les onglets, ce qu'on voit sur l'étagère, les étapes de couture, le calcul des matières nécessaires et de leur prix.
├── minigames/      Les mini-jeux : le contrat commun, la liste des jeux, et ce qu'ils partagent, et un dossier par jeu.
├── progress/       Les progrès du carnet : les catégories, leurs thèmes, et ce qu'il reste à apprendre.
├── notebook/       Les mots du carnet : la sélection dans la page, les sens proposés, la recherche.
├── dictionary/     Le dictionnaire : trouver un mot, même conjugué, et l'expression qui le contient.
├── hooks/          La logique réutilisable qui n'affiche rien : les quêtes, les séries d'exercices, la mercerie, l'atelier, la couture.
├── sound/          Le son : les airs, les bruitages, les volumes, et la boîte qui les joue.
├── ambience/       Les petites animations du décor : pétales, reflets, lucioles.
├── pwa/            L'installation comme une appli : la proposition du navigateur, et l'appareil utilisé.
├── types/          La forme des données reçues de l'API.
└── assets/         Les images.
```

Un composant qui a plusieurs fichiers a son propre dossier, avec son CSS et son test : `components/Coins/` contient `Coins.tsx`, `Coins.css` et `Coins.test.tsx`. Un fichier seul reste où il est, comme `pages/LoginPage.tsx`.

### Repères si tu connais Laravel

| Symfony | Laravel |
| --- | --- |
| Entité Doctrine + Repository | Modèle Eloquent |
| `RegisterRequest` avec `#[MapRequestPayload]` | Form Request |
| `QuestResponse` | API Resource |
| `{code:course}` dans une route | Route model binding |
| Fixtures | Seeders |
| `access_control` dans `security.yaml` | Middleware `auth` |
| Injection de dépendances automatique (autowiring) | Service container |

Une différence compte plus que les autres. Avec Eloquent, l'objet s'enregistre lui-même : `$user->save()`. Avec Doctrine, l'objet ne connaît pas la base : on le confie à l'`EntityManager` avec `persist()`, puis `flush()` écrit tout d'un coup.

## Les entités

```mermaid
erDiagram
    USER |o--o| HERO : "incarne"
    USER ||--o{ SAVED_WORD : "garde"
    USER ||--o{ RESET_PASSWORD_REQUEST : "demande"
    COURSE ||--o{ ACTIVITY : "contient"
    ACTIVITY ||--o{ QUEST : "regroupe"
    USER ||--o{ ENROLLMENT : "suit"
    COURSE ||--o{ ENROLLMENT : "est suivi par"
    USER ||--o{ QUEST_COMPLETION : "termine"
    QUEST ||--o{ QUEST_COMPLETION : "est terminée dans"
    QUEST ||--o{ EXERCISE : "propose"
    DOCUMENT |o--o{ EXERCISE : "est le texte de"
    USER ||--o{ SERIES : "joue"
    QUEST ||--o{ SERIES : "est travaillée dans"
    SERIES ||--o{ SERIES_EXERCISE : "contient"
    EXERCISE ||--o{ SERIES_EXERCISE : "est tiré dans"
    USER ||--o{ USER_ITEM : "possède"
    ITEM ||--o{ USER_ITEM : "est acheté dans"
    USER ||--o{ USER_MATERIAL : "a en stock"
    MATERIAL ||--o{ USER_MATERIAL : "est rangée dans"
    ITEM |o--o{ MATERIAL : "débloque"
    ITEM |o--o{ MATERIAL : "rend moitié moins chère"
    ITEM |o--o{ PATTERN : "débloque"
    USER ||--o{ CREATION : "commence"
    PATTERN ||--o{ CREATION : "est cousu dans"
    MATERIAL ||--o{ CREATION : "est le tissu de"

    USER {
        string email
        string password
        int coins
        string wallpaper
    }
    RESET_PASSWORD_REQUEST {
        string selector
        string hashedToken
        datetime expiresAt
    }
    COURSE {
        string code
        string language
        string level
        string exam
    }
    ACTIVITY {
        string place
        string name
        int minutes
        int difficulty
        int goal
    }
    QUEST {
        string title
        text description
    }
    ENROLLMENT {
        int total_earned
    }
    QUEST_COMPLETION {
        datetime completed_at
        int coins_earned
    }
    EXERCISE {
        string code
        string theme
        text sentence
        string answer
        json distractors
        text explanation
        string source
        json rubric
    }
    DOCUMENT {
        string code
        string title
        string genre
        json paragraphs
        json publication
        string introduction
    }
    SERIES {
        datetime started_at
        datetime finished_at
        int coins_earned
    }
    SERIES_EXERCISE {
        int position
        bool is_new
        string answer
        bool correct
    }
    ITEM {
        string code
        string category
        string name
        string effect
        string description
        int price
    }
    USER_ITEM {
        int price_paid
        datetime bought_at
        bool placed
    }
    MATERIAL {
        string code
        string type
        string name
        string description
        int price
        int extra_spools
    }
    USER_MATERIAL {
        string color
        int quantity
    }
    PATTERN {
        string code
        string name
        int spools
        int buttons
        json steps
    }
    CREATION {
        string color
        string accent_color
        string thread_color
        datetime started_at
        json scores
        int materials_value
        datetime sold_at
        int sold_price
    }
```

En mots :

- un **mot gardé** (`SavedWord`) appartient à un compte : le mot, sa définition, et la phrase où la joueuse l'a rencontré ;
- un **personnage** (`Hero`) appartient à un compte. Un compte neuf n'en a pas encore ;
- un **parcours** (`Course`) est une langue, un niveau et un examen : `fr-c1` pour le DALF C1 ;
- il contient des **activités** (`Activity`), chacune dans un lieu différent ;
- une activité regroupe des **quêtes** (`Quest`) ;
- une **inscription** (`Enrollment`) relie une joueuse à un parcours ;
- une **quête terminée** (`QuestCompletion`) relie une joueuse à une quête, avec la date et le gain ;
- un **exercice** (`Exercise`) est une phrase avec un trou, une expression à comprendre ou une simple question : sa réponse, trois mauvais choix, une explication, un thème et un lien vers une source ;
- un **document** (`Document`) est un texte à lire, avec son titre, son genre et ses paragraphes. À la gazette, c'est un dossier, et chaque paragraphe est un article. À la radio, c'est une émission, et chaque paragraphe est une réplique. Au moulin, c'est un sujet d'essai, que l'académie reprend pour l'essai entier. S'il a été publié ailleurs, `publication` garde son auteur, sa licence et sa page d'origine. À la radio, `introduction` dit qui parle, et de quoi. Six ou douze exercices le partagent. Dans les autres lieux, les exercices n'en ont pas ;
- une **série** (`Series`) est un groupe de six phrases tirées pour une joueuse, moins au champ s'il reste peu d'erreurs, vingt-cinq à l'académie, avec ce qu'elle a rapporté et son tarif : entier, moitié ou rien ;
- une **phrase de série** (`SeriesExercise`) dit ce que la joueuse a répondu, si c'était juste, et si elle voyait cette phrase pour la première fois. C'est l'historique : on ne l'efface jamais, et le tirage suivant s'en sert ;
- un **objet** (`Item`) est un outil, une décoration ou un papier peint ;
- un **objet acheté** (`UserItem`) relie une joueuse à un objet, avec la date, le prix payé, et `placed`, qui dit s'il est posé dans l'atelier. Pour un papier peint, c'est `User.wallpaper` qui compte ;
- une **matière** (`Material`) est du fil, un tissu ou des boutons. Un outil peut la débloquer (l'étagère pour la soie) ou la rendre moitié moins chère (le rouet pour le mérinos) ;
- un **stock** (`UserMaterial`) dit combien une joueuse a d'une matière, dans une couleur ;
- un **modèle** (`Pattern`) est un vêtement qu'on peut coudre : combien de bobines et de boutons il demande, et ses étapes. Un outil peut le débloquer (le métier à tisser pour le plaid et le coussin) ;
- une **création** (`Creation`) est un vêtement commencé par une joueuse : un modèle, un tissu, une ou deux couleurs, la couleur du fil, celle des boutons s'il en a, et une note par étape terminée. Elle garde aussi la valeur de ses matières et, une fois vendue, la date et le prix de vente.

Il y a deux compteurs, à ne pas confondre :

- `User.coins` est le **porte-monnaie** : ce que la joueuse possède ;
- `Enrollment.totalEarned` est le **total gagné** dans un parcours.

Une date, `User.nightFellAt`, dit quand la nuit est tombée sur le village. Elle ne compte que jusqu'à 4 h du matin.

Une série d'exercices augmente les deux. Un achat à la mercerie baisse seulement le porte-monnaie : le total gagné ne diminue jamais. Vendre un vêtement augmente seulement le porte-monnaie : le total ne compte que le français, et c'est lui qui fait venir les clientes.

## Le trajet d'un clic : choisir un lieu

Ici, rien ne passe par l'API. Les quêtes ont déjà été chargées à l'ouverture de la page.

```mermaid
sequenceDiagram
    actor J as Joueuse
    participant V as VillageMap
    participant P as VillagePage
    participant W as useWalk
    participant F as findRoute
    participant B as DialogBox

    J->>V: clique sur un lieu
    V->>P: onSelect(id)
    P->>P: retient le lieu choisi
    P->>W: walkTo(porte du lieu)
    W->>F: findRoute(départ, arrivée)
    F-->>W: les points où tourner
    P->>B: le lieu et sa quête
    P->>V: la position de l'héroïne
    V-->>J: l'héroïne marche, la carte se centre
    B-->>J: la quête du lieu s'affiche
```

1. **`VillageMap`** ne décide de rien : elle prévient seulement `VillagePage` avec `onSelect`.
2. **`VillagePage`** retient l'identifiant du lieu et demande à l'héroïne d'y aller.
3. **`findRoute`** calcule les points de passage : les rues, les allées et le pont.
4. **`useWalk`** avance d'un point à l'autre. À chaque étape, il donne la prochaine position et le temps pour y arriver.
5. **Le CSS** fait glisser l'héroïne jusqu'à cette position. React ne calcule pas les images intermédiaires.
6. **`DialogBox`** fait parler tout de suite l'habitant du lieu, qui présente la quête. Devant un lieu où l'on peut entrer, il affiche aussi le bouton « Entrer », actif seulement quand l'héroïne est arrivée. Si le lieu est fermé, il propose d'y passer la nuit.

Si la joueuse change d'avis pendant la marche, l'héroïne finit le tronçon en cours, puis prend le nouveau chemin.

Le détail du calcul et de la marche, avec un exemple complet, est dans [deplacement.md](deplacement.md).

## Le trajet d'une requête : afficher les quêtes

C'est le trajet le plus simple : lire des données, sans rien changer. Tous les autres suivent le même chemin, avec des règles en plus.

```mermaid
sequenceDiagram
    actor J as Joueuse
    participant V as VillagePage
    participant H as useQuests
    participant A as api/quests.ts
    participant S as Sécurité Symfony
    participant C as QuestController
    participant D as MySQL

    J->>V: ouvre le village
    V->>H: useQuests(fr-c1)
    H->>A: fetchQuests(fr-c1)
    A->>S: GET /api/courses/fr-c1/quests + token
    S->>D: charge la joueuse du token
    S->>C: joueuse reconnue, parcours chargé
    C->>D: les quêtes du parcours, et celles déjà terminées
    C-->>A: 200, une QuestResponse par quête
    A-->>H: la liste des quêtes
    H-->>V: quests
    V-->>J: les marqueurs sur la carte, et la quête du lieu choisi
```

Étape par étape :

1. **`VillagePage`** s'affiche et appelle **`useQuests`**, qui charge les quêtes une seule fois.
2. **`api/quests.ts`** envoie la requête avec le token dans l'en-tête `Authorization`.
3. **La sécurité Symfony** vérifie le token. S'il est absent ou invalide, la réponse est 401 et le contrôleur n'est jamais appelé.
4. **Symfony** charge le parcours à partir du `code` de l'adresse. S'il n'existe pas, la réponse est 404.
5. **`QuestController`** demande deux choses aux repositories : les quêtes du parcours, et celles que la joueuse a déjà terminées. Il demande aussi à **`SeriesAllowance`** combien de séries sont encore payées dans chaque lieu.
6. **`QuestResponse`** réunit le tout : une quête, `completed` et `paidSeriesLeft`.
7. **`VillagePage`** donne la quête du lieu choisi à **`DialogBox`**, qui affiche son titre, son gain et les tickets qui restent pour la journée.

Une quête ne se termine pas d'un clic : il faut y jouer une série. C'est le trajet suivant.

## Le trajet d'une série : six phrases

Le pont (`/pont`) propose des phrases qui ont perdu leur connecteur. Au marché (`/marche`), il leur manque un mot de vocabulaire. Au café (`/cafe`), elles contiennent une expression, à comprendre ou à compléter. On les joue par séries de six. À la bibliothèque (`/bibliotheque`), on lit un texte, et la série est faite de six de ses questions. À la gazette (`/gazette`), c'est pareil, avec un dossier de trois articles. Au moulin (`/moulin`), on construit un essai étape par étape. À l'estrade (`/estrade`), on prépare son exposé et le débat avec le jury. À la radio (`/radio`), on écoute une émission avant de répondre. Au champ (`/champ`), on reprend ses erreurs de tous les lieux. À l'académie (`/academie`), on passe un examen blanc de 24 questions.

**Le trajet est le même pour tous les lieux.** Une seule page, `ExercisePage`, reçoit un objet `ExerciseGame` qui décrit le lieu : son habitant, son histoire, ses règles et son décor. Voir [un objet par lieu](choix-techniques.md#strategy-en-version-légère--un-objet-par-lieu).

### Où vivent les phrases

Le champ et l'académie n'ont pas de phrases à eux : ils reprennent celles des autres. Elles sont écrites dans des fichiers JSON, un par lieu : `backend/data/exercises/fr-c1/bridge.json` pour le pont, `market.json` pour le marché, `cafe.json` pour le café, `library.json` pour la bibliothèque, `gazette.json` pour la gazette, `mill.json` pour le moulin, `stage.json` pour l'estrade, `radio.json` pour la radio. Le dossier donne le parcours, le nom du fichier donne le lieu, avec le code de l'enum `Place`.

```json
{
    "code": "connector-035",
    "theme": "time",
    "sentence": "Téléphone-moi ___ tu seras arrivé.",
    "answer": "dès que",
    "distractors": ["avant que", "pour que", "bien que"],
    "explanation": "« Dès que » se construit avec l’indicatif…",
    "source": "https://www.dictionnaire-academie.fr/article/A9D1707"
}
```

**Une phrase a trois formes possibles.** Soit elle a un trou, écrit `___`, et on cherche le mot qui manque. Soit elle a une expression entre étoiles, et on cherche ce qu'elle veut dire :

```json
"sentence": "Depuis son divorce, il *broie du noir*.",
"answer": "avoir des idées tristes"
```

Soit elle n'a ni trou ni étoiles : c'est une simple question, sur un texte ou sur la méthode de l'essai et de l'exposé.

**Une question ouverte a une grille.** Au lieu de mauvais choix, elle a `rubric` : les idées attendues, et les mots qui les trahissent. `answer` est alors une réponse modèle. Voir [corriger une réponse écrite](choix-techniques.md#corriger-une-réponse-écrite-sans-ia).

**Les textes ont leur propre fichier**, avec le même nom : `library.json`, `gazette.json`, `radio.json` et `mill.json`, dans `backend/data/documents/fr-c1/`. Chaque question donne le code de son texte, dans `document` :

```json
{
    "code": "reading-001",
    "document": "text-01",
    "theme": "main_idea",
    "sentence": "Quelle est l’idée principale du texte ?"
}
```

L'API envoie la phrase telle quelle. C'est le front qui la découpe, avec `exercises/sentence.ts` : voir [un seul fichier connaît le format des phrases](choix-techniques.md#un-seul-fichier-connaît-le-format-des-phrases).

La commande `app:exercises:import` les copie en base, les textes d'abord : une question a besoin de son texte. Le `code` ne change jamais : c'est lui qui dit s'il faut créer la phrase ou la mettre à jour. On peut donc relancer la commande sans créer de doublon, et sans toucher à l'historique des joueuses.

### Commencer, répondre, finir

```mermaid
sequenceDiagram
    actor J as Joueuse
    participant B as ExercisePage
    participant H as useSeries
    participant C as SeriesController
    participant T as SeriesStarter
    participant L as PickerSelector
    participant K as ExercisePicker
    participant R as AnswerRecorder
    participant D as MySQL

    B->>H: ouvre la page
    H->>C: GET /api/quests/id/series
    C-->>H: la dernière série, ou null
    J->>B: clique sur « Commencer »
    H->>C: POST /api/quests/id/series
    C->>T: start(user, quest)
    T->>D: ouvre la transaction, verrouille la joueuse
    T->>L: select(quest)
    L-->>T: la façon de tirer de ce lieu
    T->>K: pick(user, quest)
    K->>D: les phrases, et les réponses passées
    K-->>T: six phrases, ou les six questions d'un texte
    T->>D: enregistre la série
    C-->>H: 201, la série sans les réponses
    loop pour chaque phrase
        J->>B: choisit une réponse
        H->>C: POST /api/series/id/answers
        C->>R: record(user, series, phrase, réponse)
        R->>D: verrouille la joueuse, enregistre la réponse
        C-->>H: 200, la correction de cette phrase
    end
    R->>D: à la dernière réponse, verse les sous
    H-->>J: le résultat, les pièces qui tombent, le nouveau solde
```

Étape par étape :

1. **`useSeries`** demande la dernière série. La joueuse arrive toujours à l'accueil du lieu. Si la série n'est pas finie, le bouton dit « Reprendre ma série », et elle la retrouve où elle l'avait laissée.
2. **`SeriesStarter`** vérifie que la joueuse suit le parcours et qu'elle n'a pas déjà une série en cours. Sinon, la réponse est 403 ou 409.
3. **`PickerSelector`** donne la façon de tirer du lieu. Dans les huit lieux qui ont leur réserve, c'est **`BankPicker`** : il choisit six phrases, selon ce que la joueuse a déjà vu et raté. Si la première a un texte, il prend les questions de ce texte. Au champ, c'est **`MistakePicker`** : il reprend six erreurs au plus. S'il n'y en a pas, la réponse est 404, et l'habitant le dit. À l'académie, c'est **`ExamPicker`** : il compose les quatre épreuves. Voir [une stratégie par façon de tirer](choix-techniques.md#strategy-côté-serveur--une-classe-par-façon-de-tirer).
4. **`SeriesResponse`** renvoie les phrases et leurs quatre choix, mais ni la solution ni l'explication. Le thème y est aussi : au marché, il dit à quel étal va le client. Au champ et à l'académie, `place` dit de quel lieu vient chaque phrase. À la bibliothèque et à la gazette, `document` contient ce qu'il faut lire. À la radio, ce qu'il faut écouter.
5. **`AnswerRecorder`** verrouille la joueuse et enregistre la réponse. Une deuxième réponse à la même phrase est refusée avec une 409.
6. La réponse de l'API contient maintenant la solution, l'explication et la source **de cette phrase**. **`ExerciseCard`** les affiche. À l'académie, l'écran passe tout de suite à la question suivante.
7. Après la dernière réponse, **`SeriesAllowance`** dit si le lieu est encore ouvert, **`SeriesPricer`** calcule le gain, **`RewardPayer`** le verse, et la quête est notée comme terminée si c'était la première fois. Tout est dans la même transaction que la réponse.
8. **`useSeries`** transmet le nouveau solde, et **`SeriesResult`** montre le score, les sous et une fiche de correction par question.

**Pour une question ouverte**, `answers` reçoit le texte écrit, et la réponse contient aussi `ideas`, la grille avec ce qui a été trouvé. Si la joueuse a dit une idée autrement, `POST /api/series/{id}/claims` compte sa réponse juste. **`AnswerClaimer`** verse alors la différence si la série est déjà payée.

L'ordre du tirage et le calcul des sous sont expliqués dans [choix-techniques.md](choix-techniques.md#une-série-commence-par-ce-quon-na-jamais-vu).

## L'authentification

L'API est « stateless » : elle ne garde aucune session. La joueuse doit donc prouver qui elle est à chaque requête, grâce à un **token JWT**. C'est un texte signé par le serveur : on peut le lire, mais pas le modifier sans casser la signature.

### Se connecter

1. `LoginPage` appelle `signIn(email, password)`.
2. `AuthProvider` envoie `POST /api/login`. Aucun contrôleur ne s'en occupe : c'est Symfony qui vérifie le mot de passe (`json_login` dans `security.yaml`), et le bundle Lexik qui crée le token.
3. `AuthProvider` appelle `GET /api/me` pour connaître l'email et le solde.
4. Le token est gardé dans le `localStorage` du navigateur.

### S'inscrire

`RegisterPage` demande le mot de passe deux fois. `NewPassword` compare les deux à chaque lettre, et le bouton reste grisé tant qu'ils sont différents. La confirmation ne part pas à l'API : elle sert seulement à repérer une faute de frappe, et l'API n'a rien à vérifier de plus.

```mermaid
sequenceDiagram
    participant J as Joueuse
    participant R as React
    participant A as API
    participant M as Mail
    J->>R: son email et son mot de passe
    R->>A: POST /api/register
    A->>A: crée le compte, pas encore confirmé
    A->>M: le lien signé /confirmer-mon-compte
    A-->>R: 201
    R-->>J: « Presque fini ! »
    J->>R: ouvre le lien
    R->>A: PUT /api/confirmation (le lien entier)
    A->>A: vérifie la signature et la date, confirme le compte
    A-->>R: 204, ou 410 si le lien ne marche plus
    R-->>J: la page de connexion
```

1. `UserRegistration` crée le compte et envoie le mail **dans la même transaction**. Si le mail ne part pas, le compte n'est pas gardé, et on peut réessayer.
2. Tant que le lien n'est pas ouvert, `ConfirmedEmailChecker` refuse la connexion avec une 403. `LoginPage` propose alors de renvoyer le mail.
3. `ConfirmEmailPage` n'a pas de bouton : elle envoie le lien à l'API dès qu'elle s'ouvre, puis passe à la connexion.

Les raisons de ces choix sont dans [choix-techniques.md](choix-techniques.md#confirmer-son-adresse--un-lien-signé).

### Mot de passe oublié

```mermaid
sequenceDiagram
    participant J as Joueuse
    participant R as React
    participant A as API
    participant M as Mail
    J->>R: « Mot de passe oublié ? », puis son email
    R->>A: POST /api/password-resets
    A->>A: garde l'empreinte d'un code, valable une heure
    A->>M: le lien /nouveau-mot-de-passe/{code}
    A-->>R: 202, que le compte existe ou non
    J->>R: ouvre le lien, écrit deux fois son mot de passe
    R->>A: PUT /api/password (code + mot de passe)
    A->>A: vérifie le code, hache le mot de passe, efface la demande
    A-->>R: 204, ou 410 si le lien ne marche plus
```

1. `PasswordController` reçoit la demande, et `PasswordResetter` cherche le compte. Pas de compte : il s'arrête là, sans le dire.
2. Le bundle `symfonycasts/reset-password-bundle` fabrique le code et garde une ligne dans `reset_password_request`.
3. `PlayerMailer` écrit le mail avec les deux modèles Twig de `backend/templates/emails/`, et le confie à Symfony Mailer.
4. Le lien ouvre `ResetPasswordPage`, qui renvoie le code avec le nouveau mot de passe.

En développement, le mail n'arrive dans aucune vraie boîte : il s'arrête dans Mailpit, sur http://localhost:8025. L'adresse du serveur de mail est dans la variable `MAILER_DSN`. En production, elle pointe vers Brevo, sans toucher au code.

Les raisons de ces choix sont dans [choix-techniques.md](choix-techniques.md#mot-de-passe-oublié--un-lien-pas-un-mot-de-passe).

### Utiliser le token

Le front ajoute l'en-tête `Authorization: Bearer <token>`. Symfony vérifie la signature, lit l'email dans le token, puis charge la joueuse en base avec `app_user_provider`. Les contrôleurs la reçoivent avec `#[CurrentUser] User $user`.

### Qui a le droit d'entrer

Côté API, dans `backend/config/packages/security.yaml` :

```yaml
access_control:
    - { path: ^/api/(login|register|password|password-resets|confirmation|confirmation-mails|hello)$, roles: PUBLIC_ACCESS }
    - { path: ^/api, roles: IS_AUTHENTICATED_FULLY }
```

Seule la première règle qui correspond s'applique. Tout est donc fermé par défaut, sauf sept adresses. Une nouvelle route est protégée sans rien ajouter.

Côté React, `RequireAuth` montre la page d'accueil, `HomePage`, aux visiteuses, et ramène les autres adresses vers elle. C'est pour le confort : **la vraie barrière est l'API**, car tout ce qui tourne dans le navigateur peut être contourné.

### Un compte sans personnage

`RequireAuth` pose une deuxième question : ce compte a-t-il un personnage ? `GET /api/me` répond avec `hero`, ou `null`. Sans personnage, on voit `WelcomePage`, quelle que soit l'adresse : Lucette accueille la joueuse, et `POST /api/me/hero` enregistre ses réponses. `updateHero` met ensuite le compte à jour, et le village s'affiche, sans changer de page.

Les anciens comptes n'ont pas de personnage non plus : ils passent aussi par Lucette, une seule fois.

### Après un rechargement

React perd son état quand on recharge la page, mais le token est toujours dans le `localStorage`. `AuthProvider` rappelle donc `/api/me`. Pendant ce temps, `loading` vaut `true` et `RequireAuth` affiche « Chargement... », sinon la joueuse serait renvoyée à tort vers la connexion.

## Le trajet d'un achat : du clic au nouveau solde

À l'ouverture de `/mercerie`, `useShop` a déjà chargé les outils avec `GET /api/items?category=tool`. Chaque outil arrive avec `owned`, qui dit si la joueuse le possède.

```mermaid
sequenceDiagram
    actor J as Joueuse
    participant I as ItemDetails
    participant H as useShop
    participant A as api/items.ts
    participant S as Sécurité Symfony
    participant C as ItemPurchaseController
    participant M as ItemPurchaser
    participant D as MySQL

    J->>I: clique sur « Acheter »
    I->>H: onBuy(id)
    H->>A: buyItem(id)
    A->>S: POST /api/items/id/buy + token
    S->>D: charge la joueuse du token
    S->>C: joueuse reconnue, outil chargé
    C->>M: buy(user, item)
    M->>D: ouvre la transaction, verrouille et relit la joueuse
    M->>D: outil déjà acheté ?
    M->>M: spendCoins(prix)
    M->>D: enregistre le solde et l'outil acheté
    M-->>C: UserItem
    C-->>A: 201, coins
    A-->>H: le nouveau solde
    H-->>I: outil marqué comme acheté
    I-->>J: « ✓ Déjà dans ton atelier » et le menu à jour
```

Étape par étape :

1. **`ItemDetails`** affiche le bouton « Acheter ». S'il manque des sous, le bouton est désactivé et dit combien.
2. **`useShop`** passe `buying` à vrai, ce qui désactive le bouton pendant l'envoi, puis appelle `buyItem`.
3. **`api/items.ts`** envoie la requête avec `authFetch`, qui ajoute le token.
4. **Symfony** vérifie le token (sinon 401) et charge l'outil à partir de l'`id` de l'adresse (sinon 404).
5. **`ItemPurchaser`** ouvre une transaction, verrouille la joueuse et relit son solde.
6. Il vérifie qu'elle n'a pas déjà l'outil, puis **`User::spendCoins()`** retire le prix, ou refuse.
7. Il crée un **`UserItem`** avec le prix payé. Le solde et l'achat sont enregistrés ensemble.
8. **`ItemPurchaseController`** répond 201 avec le nouveau solde, ou 409 si l'outil est déjà acheté ou s'il manque des sous.
9. **`useShop`** marque l'outil comme acheté et transmet le solde avec `onCoinsChange`. L'outil quitte la boutique, et le menu se met à jour.

Le verrou de l'étape 5 est expliqué dans [choix-techniques.md](choix-techniques.md#transaction-verrou-et-contrainte-unique).

## Le trajet d'un achat de fil : du clic au stock

Le début ressemble à l'achat d'un outil. Deux choses changent : la requête transporte une couleur et une quantité, et il faut avoir de la place.

Quand la joueuse ouvre le rayon « Fils et tissus », `useMaterials` appelle `GET /api/materials`. La réponse contient les matières, leur stock par couleur, et `capacities` : la place pour chaque type.

```mermaid
sequenceDiagram
    actor J as Joueuse
    participant I as MaterialAisle
    participant H as useMaterials
    participant A as api/materials.ts
    participant S as Symfony
    participant C as MaterialPurchaseController
    participant M as MaterialPurchaser
    participant D as MySQL

    J->>I: choisit une couleur et une quantité
    J->>I: clique sur « Acheter »
    I->>H: change(buy, id, couleur, quantité)
    H->>A: changeStock(buy, id, couleur, quantité)
    A->>S: POST /api/materials/id/buy + token + JSON
    S->>S: vérifie le token, la couleur et la quantité
    S->>C: joueuse, matière et demande valides
    C->>M: buy(user, material, color, quantity)
    M->>D: ouvre la transaction, verrouille et relit la joueuse
    M->>D: quels outils a-t-elle ? combien est déjà rangé ?
    M->>M: matière débloquée ? assez de place ? assez de sous ?
    M->>D: enregistre le solde et le stock
    M-->>C: UserMaterial
    C-->>A: 201, coins et quantity
    A-->>H: le nouveau solde et le nouveau stock
    H-->>I: stock de cette couleur mis à jour
    I-->>J: « Bobines rangées : 3 / 4 » et le menu à jour
```

Étape par étape :

1. **`MaterialAisle`** retient la matière, la couleur et la quantité voulues. S'il y a un obstacle, le bouton est désactivé et dit lequel.
2. **`useMaterials`** passe `busy` à vrai et appelle `changeStock`, avec l'action `buy`.
3. **`api/materials.ts`** envoie la couleur et la quantité en JSON, avec `authFetch`.
4. **Symfony** vérifie le token (sinon 401) et charge la matière (sinon 404). `BuyMaterialRequest` vérifie que la couleur existe et que la quantité est entre 1 et 60 (sinon 422).
5. **`MaterialPurchaser`** ouvre une transaction, verrouille la joueuse, puis fait trois vérifications : matière débloquée, place suffisante, sous suffisants.
6. S'il existe déjà une ligne de stock pour cette matière et cette couleur, il l'augmente. Sinon, il la crée.
7. **`MaterialPurchaseController`** répond 201 avec le nouveau solde et la nouvelle quantité, ou 409 avec la raison du refus.
8. **`useMaterials`** met à jour le stock de cette couleur et transmet le solde avec `onCoinsChange`.

Les règles de place sont expliquées dans [choix-techniques.md](choix-techniques.md#la-place-disponible-est-calculée-pas-stockée).

### Vendre ou jeter

L'onglet « Réserve » de l'atelier montre ce que la joueuse a en stock. Vendre et jeter suivent le même chemin que l'achat, avec `/sell` ou `/discard` à la place de `/buy` : même hook, même fonction `changeStock`, même forme de réponse (`coins` et `quantity`).

Côté Symfony, `MaterialRemovalController` appelle `MaterialRemover`, qui verrouille la joueuse, retire la quantité avec `MaterialStock`, et ajoute les sous si c'est une vente. S'il n'y en a pas assez, la réponse est 409.

## Le trajet d'un meuble : ranger ou poser

À l'ouverture de `/atelier`, `useWorkshop` charge deux choses en même temps : tous les objets (`GET /api/items`) et le papier peint (`GET /api/me/workshop`).

```mermaid
sequenceDiagram
    actor J as Joueuse
    participant L as FurnitureList
    participant H as useWorkshop
    participant A as api/workshop.ts
    participant C as UserItemController
    participant D as MySQL
    participant R as WorkshopRoom

    J->>L: clique sur « Ranger »
    L->>H: onMove(id, false)
    H->>A: moveItem(id, false)
    A->>C: PATCH /api/me/items/id, placed = false
    C->>D: cherche l'objet de cette joueuse
    C->>D: enregistre placed = false
    C-->>A: 200, placed
    A-->>H: c'est fait
    H-->>L: le bouton devient « Poser »
    H-->>R: le meuble disparaît de la pièce
```

1. **`FurnitureList`** affiche « Ranger » si l'objet est posé, « Poser » sinon.
2. **`useWorkshop`** désactive les boutons pendant l'envoi, avec `busy`.
3. **`UserItemController`** cherche l'objet **de cette joueuse**. Si elle ne l'a pas acheté, la réponse est 404.
4. **`UserItem`** change d'état avec `place()` ou `store()`.
5. **`useWorkshop`** met à jour l'objet dans sa liste. La pièce et la liste lisent les mêmes données : elles changent donc ensemble.

Acheter une décoration ou un papier peint utilise la même route que les outils, `POST /api/items/{id}/buy`. Une décoration est posée tout de suite. On peut l'acheter dans l'atelier ou au rayon « Déco » de la mercerie : les deux utilisent `useWorkshop`. Les papiers peints, eux, ne s'achètent qu'à la mercerie.

Changer le papier peint suit presque le même chemin, avec `PATCH /api/me/workshop`. `WallpaperChanger` vérifie d'abord qu'il est gratuit ou acheté, sinon la réponse est 409.

### Des meubles sur lesquels on clique

L'étagère et le bocal ouvrent l'onglet « Réserve », la machine à coudre ouvre « Couture ». `WorkshopRoom` ne change pas d'onglet elle-même : elle prévient `WorkshopPage` avec `onOpen`, comme les onglets le font avec `onSelect`. Tant que la machine de la mercerie n'est pas posée, une vieille machine garde sa place sur la table.

## Le trajet d'un vêtement : choisir, puis commencer

Dans l'onglet « Couture » de l'atelier, `useSewing` charge trois choses en même temps : les modèles (`GET /api/patterns`), les matières et le stock (`GET /api/materials`), et les vêtements déjà commencés (`GET /api/me/creations`), avec `capacity`, le nombre de vêtements qu'on peut garder en cours.

Tant que la joueuse choisit, rien ne passe par l'API : l'aperçu, la liste des matières et les modèles grisés sont calculés par React.

```mermaid
sequenceDiagram
    actor J as Joueuse
    participant I as SewingPanel
    participant H as useSewing
    participant A as api/sewing.ts
    participant C as CreationController
    participant G as GarmentPlanner
    participant M as CreationStarter
    participant D as MySQL

    J->>I: choisit un modèle, un tissu et des couleurs
    I->>I: calcule ce qu'il faut et ce qui manque
    J->>I: clique sur « Commencer »
    I->>H: start(modèle, tissu, vêtement)
    H->>A: startCreation(...)
    A->>C: POST /api/patterns/id/start + token + JSON
    C->>G: plan(modèle, demande)
    G->>D: cherche le tissu
    G-->>C: GarmentPlan
    C->>M: start(user, plan)
    M->>D: ouvre la transaction, verrouille la joueuse
    M->>D: a-t-elle l'outil ? de la place sur l'établi ?
    M->>G: listNeeds(plan)
    G-->>M: tissu, 2e couleur, fil, boutons
    M->>D: retire chaque ligne du stock
    M->>D: enregistre la création
    M-->>C: Creation
    C-->>A: 201, le vêtement commencé
    A-->>H: ajouté en haut de la liste
    H->>A: fetchMaterials()
    A-->>H: le stock à jour
    H-->>J: le vêtement est dans « Mes vêtements »
```

Étape par étape :

1. **`WorkshopPage`** retient le vêtement en préparation. Elle le donne à `SewingScene`, qui le dessine en grand, et à `SewingPanel`, qui permet de le changer.
2. **`SewingPanel`** affiche ce qu'il faut, par exemple « Fil crème 1 / 2 ». S'il manque quelque chose, le bouton est gris et dit pourquoi.
3. **Symfony** vérifie le token (sinon 401) et charge le modèle (sinon 404). `StartCreationRequest` vérifie que les couleurs existent et que les deux couleurs du tissu sont différentes (sinon 422).
4. **`GarmentPlanner`** cherche la matière demandée, mais seulement parmi les tissus. Une bobine de fil n'est donc pas acceptée comme tissu : 404. Il range les choix dans un `GarmentPlan`, qui refuse un modèle à boutons sans couleur de boutons : 422.
5. **`CreationStarter`** ouvre une transaction, verrouille la joueuse, puis vérifie l'outil nécessaire et la place sur l'établi. S'il y a déjà trop de vêtements en cours, la réponse est 409.
6. Il demande la liste des matières à `GarmentPlanner` et les retire une par une : un coupon par couleur, les bobines du modèle, plus une si c'est de la soie, et les boutons du modèle. S'il en manque une seule, tout est annulé et la réponse est 409.
7. **`useSewing`** ajoute le vêtement à la liste, puis recharge le stock.

La suite du trajet, les étapes, est juste après.

### Acheter ce qu'il manque

Chercher le bon tissu, puis le bon fil, puis les bons boutons à la mercerie prend du temps. Quand il manque des matières, `SewingPanel` affiche donc un bouton avec le prix total.

1. **`getPurchase()`** calcule ce prix côté React, et dit ce qui bloque : un outil, la place, ou les sous qui manquent.
2. Le bouton envoie `POST /api/patterns/{id}/supply`, avec les mêmes données que « Commencer ».
3. **`GarmentSupplier`** demande la même liste à `GarmentPlanner`, regarde ce que la joueuse a déjà, et achète le reste avec `MaterialPurchaser`.
4. Tout se passe dans une seule transaction : si une matière ne rentre pas dans les rangements, rien n'est acheté.
5. **`useSewing`** transmet le nouveau solde, puis recharge le stock.

## Le trajet d'une étape : jouer, puis enregistrer la note

Dans la liste « Mes vêtements », « Continuer : Coupe » ouvre `/atelier/creations/{id}`. `useCreation` charge les vêtements et les outils de la joueuse, et `SewingGamePage` cherche dans `GAMES` le jeu de l'étape en cours.

```mermaid
sequenceDiagram
    actor J as Joueuse
    participant S as StepGame
    participant V as MiniGameCanvas
    participant G as CuttingGame
    participant C as CreationStepController
    participant E as Creation
    participant D as MySQL

    J->>S: clique sur « C'est parti »
    S->>G: crée une nouvelle partie
    loop à chaque image, jusqu'à la fin
        J->>V: bouge la souris ou le doigt
        V->>G: moveTo(point)
        V->>G: update(secondes), puis draw()
        V->>G: score ?
        G-->>V: null, la partie continue
    end
    G-->>V: 80, la partie est finie
    V->>S: onFinish(80)
    S->>C: POST /api/me/creations/id/steps, cutting et 80
    C->>E: completeStep(cutting, 80)
    E->>E: est-ce bien l'étape en cours ?
    C->>D: enregistre la note
    C-->>S: 200, l'étape suivante
    J->>S: clique sur « Continuer »
```

Étape par étape :

1. **`StepGame`** montre la difficulté, les règles et deux boutons. « M'entraîner d'abord » lance la même partie, mais sa note n'est pas envoyée.
2. **`MiniGameCanvas`** fait tourner le jeu. À chaque image, il donne le temps écoulé, demande le dessin et regarde si une note est arrivée. Il ne sait pas à quel jeu on joue. Avant chaque partie, il affiche un compte à rebours de trois secondes. Un jeu de rythme compte lui-même, en musique.
3. **`CuttingGame`** contient les règles de la coupe : suivre le trait, dans le temps donné. Il ne connaît ni React ni l'API. Pour la piqûre, c'est `StitchingGame` qui prend sa place, pour le tricot `KnittingGame`, pour les boutons `ButtonsGame`, pour le repassage `IroningGame`, pour la broderie `EmbroideryGame`, pour le tissage `WeavingGame`, et rien d'autre ne change.
4. **`CreationStepController`** vérifie que le vêtement est bien à la joueuse, sinon 404. `CompleteStepRequest` vérifie que l'étape existe et que la note est entre 0 et 100, sinon 422.
5. **`Creation::completeStep()`** refuse une étape qui n'est pas celle à faire : 409. Sinon, elle ajoute la note.
6. La réponse contient `currentStep`, l'étape suivante. Quand il n'y en a plus, `currentStep` vaut `null` et `quality` donne la qualité du vêtement, où l'étape la plus ratée pèse autant que la moyenne. `scores` contient la note de chaque étape terminée : React s'en sert pour dessiner les défauts sur le vêtement.
7. Si l'envoi échoue, « Réessayer » renvoie la même note : pas besoin de rejouer.

Les sept étapes ont leur jeu : on peut donc finir les douze vêtements.

## Le trajet d'une vente : un vêtement fini, une cliente

`GET /api/me/creations` renvoie `capacity` et les vêtements pas encore vendus, mais aussi `clients`, le nombre de clientes qui attendent, et `coinsBeforeNextClient`, les sous à gagner en français avant la prochaine. Chaque vêtement a `materialsValue`, la valeur de ses matières, et `price`, son prix de vente, qui vaut `null` tant qu'il n'est pas fini.

```mermaid
sequenceDiagram
    actor J as Joueuse
    participant O as SaleOffer
    participant H as useSewing
    participant C as CreationSaleController
    participant M as CreationSeller
    participant E as Creation
    participant D as MySQL

    J->>O: clique sur « Vendre », puis « Oui, vendre »
    O->>H: sell(vêtement)
    H->>C: POST /api/me/creations/id/sell + token
    C->>C: est-ce bien son vêtement ?
    C->>M: sell(user, creation)
    M->>D: ouvre la transaction, verrouille et relit la joueuse
    M->>D: relit le vêtement
    M->>M: calcule le prix avec GarmentPricer
    M->>D: reste-t-il une cliente ?
    M->>E: sell(prix)
    E->>E: est-il fini, et pas encore vendu ?
    M->>D: enregistre la vente et le nouveau solde
    C-->>H: 200, price, coins et clients
    H-->>J: le vêtement part, la cliente dit un mot, le solde monte
```

Étape par étape :

1. **`SaleOffer`** montre la valeur des matières, le gain ou la perte, et le prix. Une vente est définitive, donc il demande une confirmation. Sans cliente, le bouton est désactivé.
2. **`useSewing`** appelle `sellCreation`. La requête ne contient aucun prix : c'est le serveur qui le calcule.
3. **`CreationSaleController`** vérifie que le vêtement est bien à la joueuse, sinon 404.
4. **`CreationSeller`** ouvre une transaction, verrouille la joueuse, puis relit le vêtement.
5. **`GarmentPricer`** donne le prix, et **`Clientele`** dit s'il reste une cliente.
6. **`Creation::sell()`** note la date et le prix, et `User::earnCoins()` ajoute les sous. Les deux sont enregistrés ensemble.
7. Le contrôleur répond 409 si le vêtement n'est pas fini, s'il est déjà vendu, ou s'il n'y a pas de cliente.
8. **`useSewing`** retire le vêtement de la liste, met à jour le nombre de clientes et transmet le solde avec `onCoinsChange`.

Les règles du prix et des clientes sont expliquées dans [choix-techniques.md](choix-techniques.md#le-prix-dun-vêtement-suit-sa-qualité).
