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
| `GET /api/items` | Connectée | 200 : liste d'outils, du moins cher au plus cher | 401 |
| `POST /api/items/{id}/buy` | Connectée | 201 : `coins`, le nouveau solde | 401, 404 outil inconnu, 409 déjà acheté ou pas assez de sous |

Une quête est renvoyée avec `id`, `title`, `description`, `skill`, `place`, `rewardCoins` et `completed`. `place` est le code du lieu, par exemple `gazette`.

Un outil est renvoyé avec `id`, `code`, `name`, `effect`, `description`, `price` et `owned`. `owned` vaut vrai si la joueuse l'a déjà acheté.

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
| `ItemController` | Renvoie les outils de la mercerie, avec ceux déjà achetés | `fetchItems()` dans `api/items.ts` |
| `ItemPurchaseController` | Reçoit « j'achète cet outil » et répond 201 ou 409 | `buyItem()` dans `api/items.ts` |

Il n'y a pas de contrôleur pour `/api/login` : c'est la sécurité de Symfony qui répond.

### Service

Un service contient une règle du jeu, sans rien savoir du HTTP.

| Classe | Rôle | Utilisé par |
| --- | --- | --- |
| `UserRegistration` | Crée le compte, hache le mot de passe et inscrit au parcours par défaut | `RegisterController` |
| `QuestCompleter` | Vérifie les règles, verse les sous et garde une trace de la quête terminée | `QuestCompletionController` |
| `ItemPurchaser` | Vérifie que l'outil n'est pas déjà acheté, retire les sous et garde une trace de l'achat | `ItemPurchaseController` |

### Entity

Une entité correspond à une table de la base.

| Classe | Rôle | À savoir |
| --- | --- | --- |
| `User` | Une joueuse : email, mot de passe haché, sous | `earnCoins()` et `spendCoins()` sont les seules façons de changer le solde |
| `Course` | Un parcours : langue, niveau, examen | `DEFAULT_CODE` vaut `fr-c1` |
| `Activity` | Une activité d'un parcours, dans un lieu | `getReward()` calcule le gain ; un lieu ne sert qu'une fois par parcours |
| `Quest` | Une quête à faire | Sa compétence et son gain viennent de son activité |
| `Enrollment` | L'inscription d'une joueuse à un parcours | `totalEarned` cumule les gains ; une seule inscription par parcours |
| `QuestCompletion` | Une quête terminée par une joueuse, avec la date et le gain | Une seule par joueuse et par quête |
| `Item` | Un outil vendu à la mercerie : nom, effet, description, prix | `code` est unique, et relie l'outil à son image côté React |
| `UserItem` | Un outil acheté par une joueuse, avec la date et le prix payé | Un seul par joueuse et par outil ; supprimé avec le compte |

### Repository

Un repository regroupe les requêtes d'une entité.

| Classe | Rôle | Utilisé par |
| --- | --- | --- |
| `UserRepository` | Cherche une joueuse, et met à jour le hachage du mot de passe si besoin | `UserRegistration`, sécurité Symfony |
| `QuestRepository` | `findByCourse()` : les quêtes d'un parcours, avec leur activité | `QuestController` |
| `QuestCompletionRepository` | `findCompletedQuestIds()` : les quêtes déjà terminées d'un parcours | `QuestController`, `QuestCompleter` |
| `UserItemRepository` | `findOwnedItemIds()` : les outils déjà achetés par une joueuse | `ItemController`, `ItemPurchaser` |

`Course`, `Activity`, `Enrollment` et `Item` n'ont pas de repository à elles : le repository générique de Doctrine suffit pour l'instant.

### Dto

Un DTO est un objet qui ne fait que transporter des données.

| Classe | Rôle | Utilisé par |
| --- | --- | --- |
| `RegisterRequest` | Ce qu'on accepte à l'inscription, avec ses règles de validation | `RegisterController` |
| `QuestResponse` | Ce qu'on renvoie pour une quête | `QuestController` |
| `ItemResponse` | Ce qu'on renvoie pour un outil, avec `owned` | `ItemController` |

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
| `ItemAlreadyOwnedException` | L'outil est déjà acheté | 409 |
| `NotEnoughCoinsException` | Le solde est plus petit que le prix | 409 |

### DataFixtures

| Classe | Rôle |
| --- | --- |
| `AppFixtures` | Crée le parcours `fr-c1`, ses dix activités, trois quêtes et les dix outils de la mercerie. **La charger vide toute la base**, comptes compris |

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
| `authFetch.ts` | Envoie une requête avec le token de la joueuse connectée | `quests.ts`, `items.ts` |
| `quests.ts` | `fetchQuests()`, `completeQuest()` | `useQuests` |
| `items.ts` | `fetchItems()`, `buyItem()` | `useShop` |

### auth

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `AuthContext.ts` | Décrit ce qui est partagé, et donne `useAuth()` pour y accéder | `App`, `LoginPage`, `RequireAuth`, `VillagePage`, `ShopPage` |
| `AuthProvider.tsx` | Garde la joueuse connectée, et fournit `signIn`, `signOut` et `updateCoins` | `main.tsx` |
| `RequireAuth.tsx` | Renvoie vers `/login` si personne n'est connecté | `App` |

### hooks

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `useQuests.ts` | Charge les quêtes d'un parcours, en termine une et garde le message d'erreur | `VillagePage` |
| `useShop.ts` | Charge les outils, en achète un et garde le message d'erreur | `ShopPage` |

### village

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `places.ts` | Les douze lieux : nom, texte, position de la porte, zone cliquable et, si on peut y entrer, `path`, l'adresse de sa page | `VillagePage`, `VillageMap`, `DialogBox`, `Quest.ts` |
| `findRoute.ts` | Calcule les points de passage entre deux portes | `useWalk` |
| `useWalk.ts` | Fait avancer l'héroïne d'un point à l'autre | `VillagePage` |

Dix lieux correspondent à l'enum `Place` du back. Les deux autres, l'atelier et la mercerie, n'existent que côté React pour l'instant : ils n'ont pas d'activité. La mercerie est le seul lieu avec un `path`.

### shop

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `goods.ts` | Pour chaque code d'outil : son image et sa place dans la boutique, en pourcentages | `ShopRoom`, `ItemList`, `ItemDetails`, `ShopPage`, `Item.ts` |

L'API donne le nom, le prix et l'effet ; React donne l'image et la place. Le `code` fait le lien. Un nouvel outil doit donc être ajouté des deux côtés.

### components

Chaque composant a son dossier, avec son CSS.

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `VillageMap/VillageMap.tsx` | Affiche la carte, les lieux cliquables, les marqueurs de quête et l'héroïne | `VillagePage` |
| `DialogBox/DialogBox.tsx` | Affiche le lieu choisi, sa quête et le bouton « Terminer la quête ». Pour la mercerie : « En chemin… », puis « Entrer » à l'arrivée | `VillagePage` |
| `ShopRoom/ShopRoom.tsx` | Affiche la boutique et les outils encore à vendre, cliquables | `ShopPage` |
| `ItemList/ItemList.tsx` | Affiche tous les outils avec leur prix, ou « À toi » | `ShopPage` |
| `ItemDetails/ItemDetails.tsx` | Affiche l'outil choisi, son effet, et le bouton « Acheter » ou les sous qui manquent | `ShopPage` |
| `Coins/Coins.tsx` | Affiche la pièce et le montant, avec « sou » ou « sous » | `App`, `DialogBox`, `ItemDetails` |

### pages

| Fichier | Rôle | Adresse |
| --- | --- | --- |
| `VillagePage/VillagePage.tsx` | Le village : retient le lieu choisi et relie la carte, la marche, les quêtes et la boîte de dialogue | `/` |
| `ShopPage/ShopPage.tsx` | La mercerie : retient l'outil choisi et relie la boutique, la liste, le détail et l'achat | `/mercerie` |
| `LoginPage.tsx` | Formulaire de connexion | `/login` |
| `RegisterPage.tsx` | Formulaire d'inscription, puis renvoi vers la connexion | `/register` |

Les pages `/` et `/mercerie` sont réservées aux joueuses connectées.

### types

| Fichier | Décrit |
| --- | --- |
| `User.ts` | La réponse de `/api/me` |
| `Quest.ts` | Une quête renvoyée par l'API |
| `Item.ts` | Un outil renvoyé par l'API |

Ces types sont écrits à la main : si `QuestResponse` ou `ItemResponse` change côté PHP, il faut penser à changer `Quest.ts` ou `Item.ts`.

## Les tests

| Fichier | Vérifie |
| --- | --- |
| `HelloControllerTest` | L'API répond |
| `RegisterControllerTest` | Compte créé et inscrit à `fr-c1`, email déjà pris, données invalides |
| `AuthenticationTest` | Connexion, mauvais mot de passe, `/api/me` avec et sans token |
| `QuestControllerTest` | Liste des quêtes, token obligatoire, parcours inconnu |
| `QuestCompletionControllerTest` | Le gain est versé, une seule fois ; le token et l'inscription au parcours sont obligatoires |
| `ShopControllerTest` | Liste triée par prix, achat, deuxième achat refusé, pas assez de sous, token obligatoire |
| `App.test.tsx` | Inscription, connexion, déconnexion, pages protégées, rechargement |
| `VillagePage.test.tsx` | Quête du lieu choisi, lieu sans quête, quête terminée et solde transmis, API en panne, bouton « Entrer » actif à l'arrivée |
| `ShopPage.test.tsx` | Achat et solde transmis, achat bloqué s'il manque des sous, API en panne |
| `findRoute.test.ts` | Les chemins : même rue, allée, pont, déjà arrivée |
| `useWalk.test.ts` | L'héroïne s'arrête à la porte, et finit son bout de rue si elle change d'avis |
| `Coins.test.tsx` | Singulier et pluriel |
