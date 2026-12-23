# À quoi sert chaque fichier

## Les routes de l'API

| Route | Accès | Réponse | Erreurs |
| --- | --- | --- | --- |
| `GET /api/hello` | Public | 200 : un message de test | |
| `POST /api/register` | Public | 201 : `id`, `email` | 409 email déjà utilisé, 422 données invalides |
| `POST /api/login` | Public | 200 : `token` | 401 mauvais email ou mot de passe |
| `GET /api/me` | Connectée | 200 : `id`, `email`, `coins` | 401 |
| `GET /api/courses/{code}/quests` | Connectée | 200 : liste de quêtes | 401, 404 parcours inconnu |
| `POST /api/quests/{id}/complete` | Connectée | 201 : `coinsEarned`, `coins` | 401, 403 parcours non suivi, 404 quête inconnue, 409 déjà terminée |

Une quête est renvoyée avec `id`, `title`, `description`, `skill`, `place`, `rewardCoins` et `completed`. `place` est le code du lieu, par exemple `gazette`.

## Back : `backend/src`

### Controller

Un contrôleur reçoit la requête, appelle la bonne classe et renvoie la réponse.

| Classe | Rôle | Appelé par |
| --- | --- | --- |
| `HelloController` | Vérifie que l'API répond | Personne dans le front, utile pour tester |
| `RegisterController` | Reçoit une inscription et traduit le résultat en 201 ou 409 | `register()` dans `api/auth.ts` |
| `MeController` | Renvoie la joueuse connectée et son solde | `fetchMe()` dans `api/auth.ts` |
| `QuestController` | Renvoie les quêtes d'un parcours, avec celles déjà terminées | `fetchQuests()` dans `api/quests.ts` |
| `QuestCompletionController` | Reçoit « j'ai terminé cette quête » et répond 201, 403 ou 409 | `completeQuest()` dans `api/quests.ts` |

Il n'y a pas de contrôleur pour `/api/login` : c'est la sécurité de Symfony qui répond.

### Service

Un service contient une règle du jeu, sans rien savoir du HTTP.

| Classe | Rôle | Utilisé par |
| --- | --- | --- |
| `UserRegistration` | Crée le compte, hache le mot de passe et inscrit au parcours par défaut | `RegisterController` |
| `QuestCompleter` | Vérifie les règles, verse les sous et garde une trace de la quête terminée | `QuestCompletionController` |

### Entity

Une entité correspond à une table de la base.

| Classe | Rôle | À savoir |
| --- | --- | --- |
| `User` | Une joueuse : email, mot de passe haché, sous | `earnCoins()` est la seule façon de changer le solde |
| `Course` | Un parcours : langue, niveau, examen | `DEFAULT_CODE` vaut `fr-c1` |
| `Activity` | Une activité d'un parcours, dans un lieu | `getReward()` calcule le gain ; un lieu ne sert qu'une fois par parcours |
| `Quest` | Une quête à faire | Sa compétence et son gain viennent de son activité |
| `Enrollment` | L'inscription d'une joueuse à un parcours | `totalEarned` cumule les gains ; une seule inscription par parcours |
| `QuestCompletion` | Une quête terminée par une joueuse, avec la date et le gain | Une seule par joueuse et par quête |

### Repository

Un repository regroupe les requêtes d'une entité.

| Classe | Rôle | Utilisé par |
| --- | --- | --- |
| `UserRepository` | Cherche une joueuse, et met à jour le hachage du mot de passe si besoin | `UserRegistration`, sécurité Symfony |
| `QuestRepository` | `findByCourse()` : les quêtes d'un parcours, avec leur activité | `QuestController` |
| `QuestCompletionRepository` | `findCompletedQuestIds()` : les quêtes déjà terminées d'un parcours | `QuestController`, `QuestCompleter` |

`Course`, `Activity` et `Enrollment` n'ont pas de repository à elles : le repository générique de Doctrine suffit pour l'instant.

### Dto

Un DTO est un objet qui ne fait que transporter des données.

| Classe | Rôle | Utilisé par |
| --- | --- | --- |
| `RegisterRequest` | Ce qu'on accepte à l'inscription, avec ses règles de validation | `RegisterController` |
| `QuestResponse` | Ce qu'on renvoie pour une quête | `QuestController` |

### Enum

| Classe | Rôle | Utilisé par |
| --- | --- | --- |
| `Place` | Les dix lieux du jeu (pont, bibliothèque, radio…) | `Activity`, `AppFixtures` |
| `Difficulty` | Révision (1), entraînement (2), examen (3). Le nombre multiplie le gain | `Activity`, `AppFixtures` |

### Exception

| Classe | Veut dire | Devient |
| --- | --- | --- |
| `EmailAlreadyUsedException` | Un compte existe déjà avec cet email | 409 |
| `QuestAlreadyCompletedException` | La quête est déjà terminée | 409 |
| `NotEnrolledException` | La joueuse ne suit pas le parcours de cette quête | 403 |

### DataFixtures

| Classe | Rôle |
| --- | --- |
| `AppFixtures` | Crée le parcours `fr-c1`, ses dix activités et trois quêtes. **La charger vide toute la base**, comptes compris |

## Front : `frontend/src`

### À la racine

| Fichier | Rôle |
| --- | --- |
| `main.tsx` | Démarre React avec le routeur et `AuthProvider` |
| `App.tsx` | Affiche le menu avec le solde, et déclare les routes |
| `index.css` | Les couleurs, la police, le menu et les formulaires |
| `test-setup.ts` | Ajoute aux tests une fausse fonction `scrollTo`, car le faux navigateur jsdom ne sait pas faire défiler |

### api

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `auth.ts` | `register()`, `login()`, `fetchMe()` : appelle l'API et traduit les erreurs en messages | `RegisterPage`, `AuthProvider` |
| `quests.ts` | `fetchQuests()`, `completeQuest()` | `useQuests` |

### auth

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `AuthContext.ts` | Décrit ce qui est partagé, et donne `useAuth()` pour y accéder | `App`, `LoginPage`, `RequireAuth`, `VillagePage` |
| `AuthProvider.tsx` | Garde la joueuse connectée, et fournit `signIn`, `signOut` et `updateCoins` | `main.tsx` |
| `RequireAuth.tsx` | Renvoie vers `/login` si personne n'est connecté | `App` |

### hooks

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `useQuests.ts` | Charge les quêtes d'un parcours, en termine une et garde le message d'erreur | `VillagePage` |

### village

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `places.ts` | Les douze lieux : nom, texte, position de la porte et zone cliquable | `VillagePage`, `VillageMap`, `DialogBox`, `Quest.ts` |
| `findRoute.ts` | Calcule les points de passage entre deux portes | `useWalk` |
| `useWalk.ts` | Fait avancer l'héroïne d'un point à l'autre | `VillagePage` |

Dix lieux correspondent à l'enum `Place` du back. Les deux autres, l'atelier et la mercerie, n'existent que côté React pour l'instant : ils n'ont pas d'activité.

### components

Chaque composant a son dossier, avec son CSS.

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `VillageMap/VillageMap.tsx` | Affiche la carte, les lieux cliquables, les marqueurs de quête et l'héroïne | `VillagePage` |
| `DialogBox/DialogBox.tsx` | Affiche le lieu choisi, sa quête et le bouton « Terminer la quête » | `VillagePage` |
| `Coins/Coins.tsx` | Affiche la pièce et le montant, avec « sou » ou « sous » | `App`, `DialogBox` |

### pages

| Fichier | Rôle | Adresse |
| --- | --- | --- |
| `VillagePage/VillagePage.tsx` | Le village : retient le lieu choisi et relie la carte, la marche, les quêtes et la boîte de dialogue | `/` |
| `LoginPage.tsx` | Formulaire de connexion | `/login` |
| `RegisterPage.tsx` | Formulaire d'inscription, puis renvoi vers la connexion | `/register` |

La page `/` est réservée aux joueuses connectées.

### types

| Fichier | Décrit |
| --- | --- |
| `User.ts` | La réponse de `/api/me` |
| `Quest.ts` | Une quête renvoyée par l'API |

Ces types sont écrits à la main : si `QuestResponse` change côté PHP, il faut penser à changer `Quest.ts`.

## Les tests

| Fichier | Vérifie |
| --- | --- |
| `HelloControllerTest` | L'API répond |
| `RegisterControllerTest` | Compte créé et inscrit à `fr-c1`, email déjà pris, données invalides |
| `AuthenticationTest` | Connexion, mauvais mot de passe, `/api/me` avec et sans token |
| `QuestControllerTest` | Liste des quêtes, token obligatoire, parcours inconnu |
| `QuestCompletionControllerTest` | Le gain est versé, une seule fois ; le token et l'inscription au parcours sont obligatoires |
| `App.test.tsx` | Inscription, connexion, déconnexion, pages protégées, rechargement |
| `VillagePage.test.tsx` | Quête du lieu choisi, lieu sans quête, quête terminée et solde transmis, API en panne |
| `findRoute.test.ts` | Les chemins : même rue, allée, pont, déjà arrivée |
| `Coins.test.tsx` | Singulier et pluriel |
