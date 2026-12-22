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

Une quête est renvoyée avec `id`, `title`, `description`, `skill`, `rewardCoins` et `completed`.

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
| `App.tsx` | Affiche le menu, déclare les routes et relie `QuestList` au solde du menu |

### api

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `auth.ts` | `register()`, `login()`, `fetchMe()` : appelle l'API et traduit les erreurs en messages | `RegisterPage`, `AuthProvider` |
| `quests.ts` | `fetchQuests()`, `completeQuest()` | `QuestList` |

### auth

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `AuthContext.ts` | Décrit ce qui est partagé, et donne `useAuth()` pour y accéder | `App`, `LoginPage`, `RequireAuth` |
| `AuthProvider.tsx` | Garde la joueuse connectée, et fournit `signIn`, `signOut` et `updateCoins` | `main.tsx` |
| `RequireAuth.tsx` | Renvoie vers `/login` si personne n'est connecté | `App` |

### components

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `QuestList.tsx` | Affiche les quêtes et le bouton « Terminer la quête » | `App` |
| `Coins.tsx` | Affiche la pièce et le montant, avec « sou » ou « sous » | `App`, `QuestList` |

### pages

| Fichier | Rôle | Adresse |
| --- | --- | --- |
| `LoginPage.tsx` | Formulaire de connexion | `/login` |
| `RegisterPage.tsx` | Formulaire d'inscription, puis renvoi vers la connexion | `/register` |

La page d'accueil `/` affiche directement `QuestList`.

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
| `QuestCompletionControllerTest` | Le gain est versé, une seule fois, et le token est obligatoire |
| `App.test.tsx` | Inscription, connexion, déconnexion, pages protégées, rechargement |
| `QuestList.test.tsx` | Affichage, quête terminée et solde transmis, API en panne |
| `Coins.test.tsx` | Singulier et pluriel |
