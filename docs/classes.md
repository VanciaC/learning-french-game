# À quoi sert chaque fichier

## Les routes de l'API

| Route | Accès | Réponse | Erreurs |
| --- | --- | --- | --- |
| `GET /api/hello` | Public | 200 : un message. Docker s'en sert pour savoir si le jeu répond | |
| `POST /api/register` | Public | 201 : `id`, `email` | 409 email déjà utilisé, 422 données invalides, 503 le mail n'est pas parti |
| `POST /api/login` | Public | 200 : `token` | 401 mauvais email ou mot de passe, 403 adresse pas encore confirmée, 429 trop d'essais |
| `POST /api/confirmation-mails` | Public | 202, que le compte existe ou non : un nouveau lien part par mail | 422 email invalide, 503 le mail n'est pas parti |
| `PUT /api/confirmation` | Public, avec le lien signé | 204 : le compte est confirmé | 410 lien périmé ou modifié |
| `POST /api/password-resets` | Public | 202, que le compte existe ou non : le lien part par mail | 422 email invalide, 503 le mail n'est pas parti |
| `PUT /api/password` | Public, avec le code du lien | 204 : le mot de passe est changé | 410 lien périmé ou déjà utilisé, 422 mot de passe trop court |
| `GET /api/me` | Connectée | 200 : `id`, `email`, `coins` et `hero`, son personnage ou `null` | 401 |
| `POST /api/me/hero` | Connectée | 201 : `name`, `gender` et `look` | 401, 409 personnage déjà créé, 422 prénom invalide, ou coiffure qui ne va pas avec le genre |
| `PATCH /api/me/hero` | Connectée | 200 : comme à la création. Le genre ne change pas | 401, 404 pas encore de personnage, 422 comme à la création |
| `GET /api/courses/{code}/quests` | Connectée | 200 : liste de quêtes | 401, 404 parcours inconnu |
| `GET /api/courses/{code}/progress` | Connectée | 200 : tous les thèmes du parcours, avec `place`, `theme`, `state` (`new`, `weak` ou `known`), `rate` et `answersLeft` | 401, 404 parcours inconnu |
| `GET /api/me/words` | Connectée | 200 : les mots du carnet, le dernier gardé en premier | 401 |
| `POST /api/me/words` | Connectée | 201 : le mot gardé, avec `definition`, `nature`, `context` et `place` | 401, 409 déjà dans le carnet, 422 |
| `PATCH /api/me/words/{id}` | Connectée | 200 : la définition réécrite, le mot su ou à revoir | 401, 404 mot inconnu ou d'une autre joueuse, 422 |
| `DELETE /api/me/words/{id}` | Connectée | 204 | 401, 404 |
| `GET /api/me/tutorial` | Connectée | 200 : `learn`, `supply`, `sew` et `sell`, vrai pour chaque étape déjà faite | 401 |
| `GET /api/quests/{id}/series` | Connectée | 200 : `series`, la dernière série de cette quête ou `null`, et `paidSeriesLeft` | 401, 404 quête inconnue |
| `POST /api/quests/{id}/series` | Connectée | 201 : `series`, six phrases au plus, ou 24 à l'académie, et `paidSeriesLeft` | 401, 403 parcours non suivi, 404 quête inconnue, ou rien à proposer, 409 série déjà en cours |
| `POST /api/series/{id}/answers` | Connectée | 200 : `series`, `paidSeriesLeft` et `coins` | 401, 403 parcours non suivi, 404 série inconnue ou d'un autre compte, ou phrase qui n'est pas dedans, 409 déjà répondu, 422 réponse qui n'est pas proposée |
| `POST /api/series/{id}/claims` | Connectée | 200 : comme `answers`, avec la réponse rédigée comptée juste | 401, 403 parcours non suivi, 404 série inconnue ou d'un autre compte, ou phrase qui n'est pas dedans, 409 question à choix, ou pas encore de réponse |
| `GET /api/items` | Connectée | 200 : liste d'objets, du moins cher au plus cher. `?category=tool`, `decor` ou `wallpaper` pour filtrer | 401, 404 catégorie inconnue |
| `PATCH /api/me/items/{id}` | Connectée | 200 : `placed` | 401, 404 objet inconnu ou pas encore acheté, 422 |
| `GET /api/me/workshop` | Connectée | 200 : `wallpaper` | 401 |
| `PATCH /api/me/workshop` | Connectée | 200 : `wallpaper` | 401, 409 papier peint pas encore acheté, 422 papier peint inconnu |
| `POST /api/items/{id}/buy` | Connectée | 201 : `coins`, le nouveau solde | 401, 404 objet inconnu, 409 déjà acheté ou pas assez de sous |
| `GET /api/materials` | Connectée | 200 : `capacities` et `materials` | 401 |
| `POST /api/materials/{id}/buy` | Connectée | 201 : `coins` et `quantity`, le stock de cette couleur | 401, 404 matière inconnue, 409 outil manquant, plus de place ou pas assez de sous, 422 couleur ou quantité invalide |
| `POST /api/materials/{id}/sell` | Connectée | 200 : `coins` et `quantity`, ce qu'il reste de cette couleur | 401, 404 matière inconnue, 409 pas assez en stock, 422 couleur ou quantité invalide |
| `POST /api/materials/{id}/discard` | Connectée | 200 : comme `sell`, mais `coins` ne change pas | les mêmes |
| `GET /api/patterns` | Connectée | 200 : liste des modèles de couture | 401 |
| `POST /api/patterns/{id}/start` | Connectée | 201 : le vêtement commencé | 401, 404 modèle ou tissu inconnu, 409 outil manquant, trop de vêtements en cours ou pas assez de matières, 422 couleur inconnue, deux fois la même, ou couleur des boutons oubliée |
| `POST /api/patterns/{id}/supply` | Connectée | 201 : `coins`, le nouveau solde, une fois achetées les matières qui manquent | 401, 404 modèle ou tissu inconnu, 409 outil manquant, plus de place ou pas assez de sous, 422 comme pour `start` |
| `GET /api/me/creations` | Connectée | 200 : `capacity`, le nombre de vêtements qu'elle peut avoir en cours, `clients`, les clientes qui attendent, `coinsBeforeNextClient`, les sous à gagner en français avant la prochaine, et `creations`, ses vêtements pas encore vendus, du plus récent au plus ancien | 401 |
| `POST /api/me/creations/{id}/steps` | Connectée | 200 : le vêtement, avec son étape suivante | 401, 404 vêtement inconnu ou d'un autre compte, 409 ce n'est pas l'étape à faire, 422 étape inconnue ou note hors de 0 à 100 |
| `POST /api/me/creations/{id}/sell` | Connectée | 200 : `price`, le prix de vente, `coins`, le nouveau solde, et `clients`, les clientes qui restent | 401, 404 vêtement inconnu ou d'un autre compte, 409 vêtement pas fini, déjà vendu, ou pas de cliente |

Une quête est renvoyée avec `id`, `title`, `description`, `skill`, `place`, `rewardCoins`, `completed` et `paidSeriesLeft`. `place` est le code du lieu, par exemple `gazette`. Une quête est terminée à la fin de sa première série.

Une série est renvoyée avec `id`, `finished`, `coinsEarned` (`null` tant qu'elle n'est pas finie) et `exercises`. Chaque phrase contient `id`, `sentence` (le trou est écrit `___`, l'expression à comprendre est entre étoiles), `choices`, `isNew`, `answer`, `correct`, `solution`, `explanation`, `source`, `place` et `document`. `ideasNeeded` est le nombre d'idées à donner dans une réponse rédigée, ou `null` s'il suffit de choisir : `choices` est alors rempli. `ideas` est la grille corrigée. `answer`, `correct`, `solution`, `explanation`, `source` et `ideas` valent `null` tant qu'on n'a pas répondu. `place` est le lieu d'où vient la phrase. `document` est le texte à lire, avec `title`, `genre` et `paragraphs`, ou `null` s'il n'y en a pas. À la gazette, chaque paragraphe est un des deux témoignages. À la radio, c'est une réplique, avec le nom de la personne : « Inès : Bonjour ! », et `introduction` dit qui parle, et de quoi. `paidSeriesLeft` est le nombre de séries qui rapportent encore des sous aujourd'hui dans ce lieu. À 0, il est fermé. Pour répondre, on envoie `exerciseId` et `answer`.

Un personnage est renvoyé avec `name`, `gender` (`woman` ou `man`) et `look`, qui contient `haircut`, `hairColor`, `skin`, `outfit`, `scarf` (une couleur ou `null`) et `glasses`.

Un objet est renvoyé avec `id`, `code`, `category` (`tool`, `decor` ou `wallpaper`), `name`, `effect`, `description`, `price`, `owned` et `placed`. `owned` vaut vrai si la joueuse l'a déjà acheté, `placed` s'il est posé dans son atelier.

Une matière est renvoyée avec `id`, `code`, `type` (`fabric`, `thread` ou `button`), `name`, `description`, `price`, `resalePrice`, `lockedBy`, `stock` et `extraSpools`. `price` tient déjà compte du rouet. `resalePrice` est ce que rapporte une unité revendue : la moitié de `price`, arrondie vers le bas. `lockedBy` est le nom de l'outil qui manque, ou `null`. `stock` donne la quantité par couleur, par exemple `{"sage": 3}`. `extraSpools` est le nombre de bobines en plus que ce tissu demande : 1 pour la soie, 0 sinon. `capacities` donne la place totale par type, par exemple `{"fabric": 2, "thread": 4, "button": 5}`.

Pour acheter une matière, on envoie `color` et `quantity` (de 1 à 60). Pour la vendre ou la jeter, les mêmes champs, sans maximum : le stock peut dépasser la place, et il faut pouvoir le vider.

Un modèle est renvoyé avec `id`, `code`, `name`, `spools`, `buttons`, `steps` et `lockedBy`. `spools` est le nombre de bobines, sans compter celle de la soie. `buttons` est le nombre de boutons, ou 0. `steps` est la liste des étapes, par exemple `["cutting", "stitching"]`.

Pour commencer un vêtement, ou acheter ce qu'il lui manque, on envoie `fabricId`, `color`, `threadColor` et, si on veut une deuxième couleur, `accentColor`. `buttonColor` est obligatoire si le modèle a des boutons, et ignorée sinon. La réponse de `start` contient `id`, `pattern` (le code du modèle), `name`, `fabric` (le code du tissu), les quatre couleurs (`accentColor` et `buttonColor` peuvent être `null`), `steps`, `scores`, `currentStep`, `quality`, `materialsValue` et `price`. `scores` est la liste des notes déjà obtenues, dans l'ordre des étapes. `currentStep` est l'étape à faire, ou `null` si le vêtement est fini. `quality` est la qualité du vêtement, de 0 à 100, ou `null` s'il reste une étape. `materialsValue` est la valeur des matières, au prix normal. `price` est le prix de vente, ou `null` si le vêtement n'est pas fini.

Pour terminer une étape, on envoie `step`, par exemple `cutting`, et `score`, de 0 à 100. Pour vendre un vêtement, on n'envoie rien : le serveur calcule le prix.

## Back : `backend/src`

### Controller

Un contrôleur reçoit la requête, appelle la bonne classe et renvoie la réponse.

| Classe | Rôle | Appelé par |
| --- | --- | --- |
| `HelloController` | Vérifie que l'API répond | Personne dans le front, utile pour tester |
| `RegisterController` | Reçoit une inscription et traduit le résultat en 201, 409 ou 503 | `register()` dans `api/auth.ts` |
| `ConfirmationController` | `sendAgain()` renvoie le lien (202 ou 503), `confirm()` confirme le compte (204 ou 410) | `api/confirmation.ts` |
| `PasswordController` | `ask()` envoie un lien (202 ou 503), `change()` enregistre le nouveau mot de passe (204, 410 ou 422) | `api/password.ts` |
| `MeController` | Renvoie la joueuse connectée et son solde | `fetchMe()` dans `api/auth.ts` |
| `HeroController` | `create()` crée le personnage du compte, `update()` change son prénom et son apparence ; répond 201, 200, 404, 409 ou 422 | `api/hero.ts` |
| `QuestController` | Renvoie les quêtes d'un parcours, avec celles déjà terminées | `fetchQuests()` dans `api/quests.ts` |
| `SeriesController` | `latest()` renvoie la dernière série, `start()` en commence une, `answer()` reçoit une réponse, `claim()` la réclame ; traduit les refus en 403, 404, 409 ou 422 | `api/series.ts` |
| `DayController` | `show()` dit s'il fait nuit et quels lieux manquent à la tournée ; `end()` laisse tomber la nuit, ou répond 409 | `api/day.ts` |
| `ProgressController` | Renvoie le carnet : où en est la joueuse, thème par thème | `api/progress.ts` |
| `SavedWordController` | Les mots du carnet : `list()`, `save()`, `update()` et `remove()`. `findMine()` cache les mots des autres | `api/words.ts` |
| `ItemController` | Renvoie les objets, tous ou d'une seule catégorie, avec ceux déjà achetés | `fetchItems()` dans `api/items.ts`, `fetchWorkshopItems()` dans `api/workshop.ts` |
| `UserItemController` | Pose ou range un objet déjà acheté | `moveItem()` dans `api/workshop.ts` |
| `WorkshopController` | Donne le papier peint de l'atelier, ou le change et répond 200 ou 409 | `fetchWorkshop()` et `changeWallpaper()` dans `api/workshop.ts` |
| `ItemPurchaseController` | Reçoit « j'achète cet outil » et répond 201 ou 409 | `buyItem()` dans `api/items.ts` |
| `MaterialController` | Renvoie les fils, les tissus et les boutons, le stock de la joueuse et la place dont elle dispose | `fetchMaterials()` dans `api/materials.ts` |
| `MaterialPurchaseController` | Reçoit « j'achète cette matière » et répond 201 ou 409 | `changeStock()` dans `api/materials.ts` |
| `MaterialRemovalController` | `sell()` vend une matière, `discard()` la jette ; répond 200 ou 409 | `changeStock()` dans `api/materials.ts` |
| `PatternController` | Renvoie les modèles, avec l'outil qui manque s'il y en a un | `fetchPatterns()` dans `api/sewing.ts` |
| `CreationController` | `index()` renvoie les vêtements pas encore vendus, avec leur prix, le nombre permis en cours et les clientes ; `start()` en commence un et répond 201, 404, 409 ou 422 ; `abandon()` en jette un | `fetchCreations()`, `startCreation()` et `abandonCreation()` dans `api/sewing.ts` |
| `GarmentSupplyController` | Reçoit « achète ce qu'il manque pour ce vêtement » et répond 201, 404, 409 ou 422 | `buySupplies()` dans `api/sewing.ts` |
| `CreationStepController` | Reçoit la note d'une étape et répond 200, 404 ou 409 | `completeStep()` dans `api/sewing.ts` |
| `CreationSaleController` | Reçoit « je vends ce vêtement » et répond 200, 404 ou 409 | `sellCreation()` dans `api/sewing.ts` |

Il n'y a pas de contrôleur pour `/api/login` : c'est la sécurité de Symfony qui répond.

### Service

Un service contient une règle du jeu, sans rien savoir du HTTP.

| Classe | Rôle | Utilisé par |
| --- | --- | --- |
| `UserRegistration` | Crée le compte, hache le mot de passe, inscrit au parcours par défaut et envoie le lien de confirmation. Si le mail ne part pas, rien n'est gardé | `RegisterController` |
| `EmailConfirmation` | Envoie le lien, le renvoie trois fois au plus par quart d'heure, et confirme le compte | `UserRegistration`, `ConfirmationController` |
| `ConfirmationLink` | Fabrique le lien signé, et vérifie qu'il vient bien du jeu | `EmailConfirmation` |
| `PasswordResetter` | Les règles du mot de passe oublié : envoyer un lien sans dire si le compte existe, puis changer le mot de passe | `PasswordController` |
| `PlayerMailer` | Écrit et envoie les mails du jeu, avec leur modèle et leur lien | `PasswordResetter`, `EmailConfirmation` |
| `RewardPayer` | Ajoute les sous au porte-monnaie et au total gagné en français. À appeler avec la joueuse verrouillée | `AnswerRecorder` |
| `DocumentImporter` | Lit les fichiers de `data/documents/` ; crée les textes, ou met à jour ceux qui existent, et les renvoie rangés par code | `ExerciseImporter` |
| `ExerciseImporter` | Fait importer les textes, puis lit les fichiers de `data/exercises/` ; crée les phrases, ou met à jour celles qui existent | `ImportExercisesCommand`, `GameInstaller` |
| `GameInstaller` | Remplit une base vide : le parcours `fr-c1`, ses dix activités et leurs dix quêtes, les douze outils et les six matières de la mercerie, les onze décorations, les cinq papiers peints et les douze modèles, puis les exercices. Ce qui existe déjà n'est pas touché | `InstallGameCommand`, `AppFixtures` |
| `SeriesStarter` | Vérifie qu'aucune série n'est en cours et que le lieu est ouvert, puis en crée une | `SeriesController` |
| `ExercisePicker` | **Interface** : une façon de composer une série, avec `pick()` | `BankPicker`, `MistakePicker`, `ExamPicker`, `PickerSelector`, `SeriesPricer` |
| `BankPicker` | Puise dans la réserve du lieu : les phrases jamais vues, puis les ratées, puis les réussies. Avec un texte, prend six de ses questions. `pickForExam()` préfère une série où l'on rédige | `PickerSelector`, `ExamPicker` |
| `MistakePicker` | Reprend les questions ratées dans tous les lieux, les plus anciennes d'abord | `PickerSelector` |
| `ExamPicker` | Compose l'examen blanc : 24 questions tirées dans cinq lieux avec `BankPicker`, en gardant celles où l'on rédige, et un essai | `PickerSelector` |
| `PickerSelector` | `select()` donne la façon de tirer d'un lieu | `SeriesStarter` |
| `ThemeAnalyzer` | `analyze()` : le résultat de chaque thème ; `findWeakest()` : celui que la joueuse rate le plus, ou `null` | `BankPicker`, `ProgressBook` |
| `ProgressBook` | Le carnet : tous les thèmes du parcours, même jamais vus, avec leur résultat | `ProgressController` |
| `AnswerRecorder` | Enregistre une réponse. À la dernière, paie la série et termine la quête | `SeriesController` |
| `AnswerClaimer` | Compte juste une réponse rédigée que la grille n’a pas reconnue, et paie la différence si la série est finie | `SeriesController` |
| `SeriesPricer` | Le gain d'une série : une part par bonne réponse, la moitié pour une phrase déjà vue. Au champ, une part entière. Le tarif du moment (`PayRate`) s'applique à la fin | `AnswerRecorder` |
| `SeriesAllowance` | Combien de séries sont encore payées aujourd'hui, et à quel tarif : `getPayRate()`, `countLeft()` pour une quête, `countLeftByQuest()` pour toute la carte | `SeriesController`, `QuestController`, `SeriesStarter`, `AnswerRecorder` |
| `VillageDay` | Quand la journée a commencé (4 h à Paris), et s'il fait nuit pour une joueuse | `DayController`, `SeriesAllowance`, `VillageRound`, `SeriesStarter`, `Clientele`, `MaterialPricer`, `ItemPurchaser` |
| `VillageRound` | Les lieux qui manquent à la tournée, et `endDay()` pour laisser tomber la nuit | `DayController` |
| `TutorialTracker` | Où en est la joueuse dans le tutoriel, d'après ce qu'elle a déjà fait | `TutorialController` |
| `ItemPurchaser` | Refuse la vente la nuit, vérifie que l'outil n'est pas déjà acheté, retire les sous et garde une trace de l'achat | `ItemPurchaseController` |
| `MaterialPricer` | Le prix d'une matière à cet instant : 20 % de plus la nuit, arrondi au sou le plus proche | `MaterialController`, `MaterialPurchaser` |
| `MaterialPurchaser` | Vérifie l'outil nécessaire et la place, retire les sous et augmente le stock | `MaterialPurchaseController`, `GarmentSupplier` |
| `MaterialStock` | `take()` retire une quantité du stock, et supprime la ligne arrivée à zéro | `CreationStarter`, `MaterialRemover` |
| `MaterialRemover` | Vend une matière à moitié prix, ou la jette | `MaterialRemovalController` |
| `GarmentPlanner` | `plan()` rassemble les choix de la joueuse ; `listNeeds()` donne les matières qu'il faut | `CreationController`, `GarmentSupplyController`, `CreationStarter`, `GarmentSupplier` |
| `GarmentSupplier` | Achète d'un coup tout ce qui manque pour un vêtement, ou rien | `GarmentSupplyController` |
| `Workbench` | L'établi : combien de vêtements on peut avoir en cours, et s'il est plein | `CreationController`, `CreationStarter` |
| `WallpaperChanger` | Vérifie que le papier peint est gratuit ou acheté, puis le pose | `WorkshopController` |
| `CreationStarter` | Vérifie l'outil nécessaire et la place sur l'établi, retire les matières du stock, additionne leur valeur, et crée le vêtement | `CreationController` |
| `CreationAbandoner` | Jette un vêtement pas fini : ses matières sont perdues | `CreationController` |
| `GarmentPricer` | Le prix d'un vêtement fini : la valeur de ses matières, un taux selon la qualité, et 10 % de plus avec le mannequin | `CreationController`, `CreationStepController`, `CreationSeller` |
| `Clientele` | Combien de clientes attendent, et les sous à gagner en français avant la prochaine. Aucune la nuit, toujours une quand tout est acheté | `CreationController`, `CreationSaleController`, `CreationSeller` |
| `CreationSeller` | Vérifie que le vêtement est fini, pas encore vendu, et qu'une cliente attend, puis le vend et verse les sous | `CreationSaleController` |

### ValueObject

Un value object transporte des valeurs qui vont ensemble. Il n'est pas enregistré en base, et il ne change jamais.

| Classe | Rôle | Utilisé par |
| --- | --- | --- |
| `GarmentPlan` | Un vêtement prévu : modèle, tissu et couleurs. Refuse un modèle à boutons sans couleur de boutons, et oublie cette couleur si le modèle n'en a pas | `GarmentPlanner`, `CreationStarter`, `GarmentSupplier` |
| `MaterialNeed` | Une ligne de la liste de courses : une matière, une couleur, une quantité. `getValue()` donne sa valeur au prix normal | `GarmentPlanner`, `CreationStarter` |
| `ExerciseContent` | Tout ce qui est écrit pour un exercice : thème, phrase, réponse, mauvais choix, explication, source, et, s'il y en a, le texte à lire et la grille d'une réponse rédigée | `ExerciseImporter`, `Exercise` |
| `PickedExercise` | Une phrase tirée, et si la joueuse la voit pour la première fois | `BankPicker`, `MistakePicker`, `SeriesStarter` |
| `Rubric` | La grille d’une réponse rédigée. `findIdeas()` dit quelles idées sont là, `isMetBy()` s’il y en a assez. `minWords` en fait un essai, que la joueuse valide elle-même | `ExerciseImporter`, `Exercise`, `SeriesExerciseResponse` |
| `Publication` | L’auteur, la licence et la page d’origine d’une émission ou d’un article, et son fichier son ou sa vidéo | `DocumentImporter`, `Document`, `DocumentResponse` |
| `AnswerHistory` | La dernière réponse à chaque exercice : `hasSeen()`, `getMissedIds()`, `getSucceededIds()` | `BankPicker`, `MistakePicker` |
| `ThemeResult` | Les réponses données sur un thème : `getRate()` sur les dix dernières, et `getState()` | `ThemeAnalyzer`, `ProgressBook`, `ThemeResponse` |

### Entity

Une entité correspond à une table de la base.

| Classe | Rôle | À savoir |
| --- | --- | --- |
| `User` | Une joueuse : email, mot de passe haché, sous, papier peint | `earnCoins()` et `spendCoins()` sont les seules façons de changer le solde |
| `ResetPasswordRequest` | Une demande de nouveau mot de passe : la joueuse, l'empreinte du code et la date de fin | Le bundle la crée et l'efface. Le code lui-même n'est jamais enregistré |
| `Hero` | Le personnage d’un compte : prénom, genre, apparence | `changeLook()` refuse une coiffure qui ne va pas avec le genre ; aucune méthode ne change le genre |
| `SavedWord` | Un mot ou une expression gardé dans le carnet, avec sa phrase et son lieu | Un mot une seule fois par compte ; `markAsKnown()` et `markForReview()` changent son état |
| `Look` | L’apparence : coiffure, cheveux, peau, vêtement, écharpe, lunettes | Un embeddable : ses colonnes sont dans la table `hero`. On le remplace, on ne le modifie pas |
| `Course` | Un parcours : langue, niveau, examen | `DEFAULT_CODE` vaut `fr-c1` |
| `Activity` | Une activité d'un parcours, dans un lieu | `getReward()` calcule le gain ; un lieu ne sert qu'une fois par parcours |
| `Quest` | Une quête à faire | Sa compétence et son gain viennent de son activité |
| `Enrollment` | L'inscription d'une joueuse à un parcours | `totalEarned` cumule les gains en français, et fait venir les clientes ; une seule inscription par parcours |
| `QuestCompletion` | Une quête terminée par une joueuse, avec la date et le gain | Une seule par joueuse et par quête |
| `Document` | Un texte à lire, partagé par six ou douze exercices : code, titre, genre, paragraphes, publication d'origine, et présentation avant l'écoute | `rewrite()` met le contenu à jour ; `code` est unique |
| `Exercise` | Une phrase avec un trou, une expression à comprendre ou une simple question : code, thème, phrase, réponse, mauvais choix, explication, source | `getChoices()` range les choix par ordre alphabétique, pour ne pas trahir la réponse ; `rewrite()` met le contenu à jour ; `code` est unique |
| `Series` | Six phrases tirées pour une joueuse, avec les dates et le gain | `isFullyAnswered()` dit si tout est répondu ; `finish()` note le gain et la date ; supprimée avec le compte |
| `SeriesExercise` | Une phrase dans une série : place, réponse donnée, juste ou non, première fois ou non | `answer()` corrige, et refuse une deuxième réponse ou un choix inconnu ; `claim()` compte juste une réponse rédigée ; une phrase ne sert qu'une fois par série |
| `Item` | Un outil, une décoration ou un papier peint : catégorie, nom, effet, description, prix | `code` est unique, et relie l'objet à son image côté React |
| `UserItem` | Un objet acheté par une joueuse, avec la date et le prix payé | Un seul par joueuse et par objet ; `place()` et `store()` le posent ou le rangent ; supprimé avec le compte |
| `Material` | Un fil, un tissu ou des boutons : type, nom, description, prix, bobines en plus | `getPrice()` donne le prix normal ; `getPriceWith()`, `getResalePriceWith()` et `isUnlockedWith()` répondent selon les outils de la joueuse |
| `UserMaterial` | Le stock d'une joueuse pour une matière et une couleur | Une seule ligne par joueuse, matière et couleur ; `add()` et `take()` refusent moins d'une unité, et `take()` refuse de prendre plus que le stock |
| `Pattern` | Un modèle : nom, bobines, boutons, étapes, outil nécessaire | `getSpoolsWith()` ajoute la bobine de la soie ; `hasButtons()` dit s'il faut des boutons ; `isUnlockedWith()` répond selon les outils de la joueuse |
| `Creation` | Un vêtement commencé : modèle, tissu, couleurs, date, notes, valeur des matières, date et prix de vente | `getCurrentStep()` donne l'étape à faire ; `isFinished()` dit s'il n'en reste plus ; `completeStep()` ajoute une note, ou refuse si ce n'est pas la bonne étape ; `getScores()` donne les notes déjà obtenues ; `getQuality()` donne la qualité à la fin, plafonnée s'il y a un défaut ; `sell()` note la vente, ou refuse si le vêtement n'est pas fini ou déjà vendu ; `accentColor` est vide si le vêtement n'a qu'une couleur, `buttonColor` s'il n'a pas de boutons ; supprimé avec le compte |

### Repository

Un repository regroupe les requêtes d'une entité.

| Classe | Rôle | Utilisé par |
| --- | --- | --- |
| `UserRepository` | Cherche une joueuse, et met à jour le hachage du mot de passe si besoin | `UserRegistration`, sécurité Symfony |
| `ResetPasswordRequestRepository` | Les demandes de nouveau mot de passe, avec les méthodes que le bundle attend | `symfonycasts/reset-password-bundle` |
| `QuestRepository` | `findByCourse()` : les quêtes d'un parcours, avec leur activité ; `findOneByPlace()` : celle d'un lieu | `QuestController`, `ExerciseImporter`, `ExamPicker` |
| `QuestCompletionRepository` | `findCompletedQuestIds()` : les quêtes déjà terminées d'un parcours | `QuestController`, `AnswerRecorder` |
| `ExerciseRepository` | `findCourseThemes()` : les thèmes travaillés dans chaque lieu. Pour le reste, les méthodes de Doctrine suffisent | `ProgressBook`, `ExerciseImporter`, `BankPicker`, `MistakePicker` |
| `DocumentRepository` | Les méthodes de Doctrine suffisent : `findOneBy()` retrouve un texte par son code | `DocumentImporter` |
| `SeriesRepository` | `findLatest()` : la dernière série d'une joueuse ; `countFinishedSince()` : ses séries finies depuis une date, par quête ; `hasFinishedOne()` : en a-t-elle déjà fini une | `SeriesController`, `SeriesStarter`, `SeriesAllowance`, `TutorialTracker` |
| `SeriesExerciseRepository` | `findAnswers()` : les réponses d'une joueuse aux exercices d'une quête, même données au champ ; `findCourseAnswers()` : celles de tout le parcours. De la plus ancienne à la plus récente | `BankPicker`, `MistakePicker` |
| `UserItemRepository` | `findByUserIndexedByItem()` : les objets achetés, rangés par id d'objet ; `findOwnedItemCodes()` : seulement leurs codes | `ItemController`, `UserItemController`, `ItemPurchaser`, `MaterialController`, `MaterialPurchaser`, `MaterialRemover`, `PatternController`, `CreationController`, `CreationStepController`, `CreationStarter`, `CreationSeller`, `Workbench`, `WallpaperChanger` |
| `UserMaterialRepository` | `findStock()` : le stock par matière et par couleur ; `countStored()` : le total rangé pour un type ; `countOwned()` : ce qu'on a d'une matière dans une couleur | `MaterialController`, `MaterialPurchaser`, `MaterialStock`, `GarmentSupplier`, `TutorialTracker` |
| `CreationRepository` | `findUnsoldByUser()` : les vêtements d'une joueuse pas encore vendus, avec leur modèle et leur tissu ; `countSoldBy()` : combien elle en a vendu | `CreationController`, `Workbench`, `Clientele` |
| `EnrollmentRepository` | `sumEarnedBy()` : tout ce qu'une joueuse a gagné en français, même déjà dépensé ; `findFor()` : son inscription au parcours d'une quête | `Clientele`, `RewardPayer`, `SeriesStarter` |

`Course`, `Activity`, `Item`, `Material` et `Pattern` n'ont pas de repository à elles : le repository générique de Doctrine suffit pour l'instant.

### Dto

Un DTO est un objet qui ne fait que transporter des données.

| Classe | Rôle | Utilisé par |
| --- | --- | --- |
| `RegisterRequest` | Ce qu'on accepte à l'inscription, avec ses règles de validation | `RegisterController` |
| `ThemeResponse` | Une ligne du carnet : le lieu, le thème, son état, le taux et les réponses qui manquent | `ProgressBook` |
| `ForgotPasswordRequest` | L'email de celle qui a oublié son mot de passe | `PasswordController` |
| `ConfirmationMailRequest` | L'email de celle qui attend son lien | `ConfirmationController` |
| `ConfirmEmailRequest` | Le lien reçu par mail | `ConfirmationController` |
| `NewPasswordRequest` | Le code du lien et le nouveau mot de passe, 8 caractères au moins | `PasswordController` |
| `QuestResponse` | Ce qu'on renvoie pour une quête, avec `completed` et `paidSeriesLeft` | `QuestController` |
| `CreateHeroRequest` | Ce qu’on accepte pour créer un personnage : un prénom de 20 caractères au plus, un genre, une apparence | `HeroController` |
| `UpdateHeroRequest` | La même chose, sans le genre | `HeroController` |
| `HeroResponse` | Ce qu’on renvoie pour un personnage | `HeroController`, `MeController` |
| `SaveWordRequest`, `UpdateWordRequest` | Ce qu’on accepte pour garder un mot, puis pour changer sa définition ou son état | `SavedWordController` |
| `SavedWordResponse` | Ce qu’on renvoie pour un mot du carnet | `SavedWordController` |
| `TutorialResponse` | Ce qu'on renvoie pour le tutoriel : ses quatre étapes, faites ou non | `TutorialController`, `TutorialTracker` |
| `AnswerRequest` | Ce qu'on accepte pour répondre : une phrase et un choix | `SeriesController` |
| `ClaimRequest` | Ce qu’on accepte pour réclamer une réponse : une phrase | `SeriesController` |
| `DocumentResponse` | Ce qu'on renvoie pour un texte : titre, genre, paragraphes, sa publication d'origine et sa présentation | `SeriesExerciseResponse` |
| `SeriesResponse` | Ce qu'on renvoie pour une série, avec ses phrases | `SeriesController` |
| `SeriesExerciseResponse` | Ce qu'on renvoie pour une phrase, avec son thème, son lieu et son texte. La solution, l'explication et la source seulement après la réponse | `SeriesResponse` |
| `ItemResponse` | Ce qu'on renvoie pour un objet, avec `owned` et `placed` | `ItemController` |
| `MoveItemRequest` | Ce qu'on accepte pour poser ou ranger un objet : `placed` | `UserItemController` |
| `WorkshopRequest` | Ce qu'on accepte pour changer l'atelier : un papier peint connu | `WorkshopController` |
| `BuyMaterialRequest` | Ce qu'on accepte pour acheter une matière : une couleur connue, une quantité de 1 à 60 | `MaterialPurchaseController` |
| `RemoveMaterialRequest` | Ce qu'on accepte pour vendre ou jeter une matière : une couleur connue, une quantité positive | `MaterialRemovalController` |
| `MaterialResponse` | Ce qu'on renvoie pour une matière, avec son prix réel, son prix de revente, `lockedBy`, le stock et les bobines en plus | `MaterialController` |
| `PatternResponse` | Ce qu'on renvoie pour un modèle, avec ses boutons et `lockedBy` | `PatternController` |
| `StartCreationRequest` | Ce qu'on accepte pour commencer un vêtement, ou acheter ce qu'il lui manque : un tissu, des couleurs connues, une deuxième couleur différente | `CreationController`, `GarmentSupplyController`, `GarmentPlanner` |
| `CreationResponse` | Ce qu'on renvoie pour un vêtement, avec les notes, l'étape à faire, la qualité, la valeur des matières et le prix de vente | `CreationController`, `CreationStepController` |
| `CompleteStepRequest` | Ce qu'on accepte pour terminer une étape : une étape connue, une note de 0 à 100 | `CreationStepController` |

### Enum

| Classe | Rôle | Utilisé par |
| --- | --- | --- |
| `Place` | Les dix lieux du jeu (pont, bibliothèque, radio…). `isMadeForReview()` est vrai au champ, où réviser est payé en entier ; `isPartOfRound()` dit s'il compte dans la tournée ; `isExam()` et `getPaidSeriesPerDay()` donnent sa limite du jour | `PickerSelector`, `SeriesPricer`, `SeriesAllowance`, `SeriesStarter`, `VillageRound`, `QuestResponse`, `Activity`, `GameInstaller`, `ExerciseImporter`, `QuestRepository` |
| `PayRate` | Ce que rapporte une série : entier, moitié ou rien. `apply()` calcule | `SeriesAllowance`, `SeriesPricer`, `Series` |
| `ThemeState` | Où en est un thème : à découvrir, à reprendre ou su | `ThemeResult`, `ThemeAnalyzer`, `ThemeResponse` |
| `Difficulty` | Révision (1), entraînement (2), examen (3). Le nombre multiplie le gain | `Activity`, `GameInstaller` |
| `Color` | Les quatorze couleurs de fil, de tissu et de boutons | `UserMaterial`, `Creation`, `BuyMaterialRequest`, `RemoveMaterialRequest`, `StartCreationRequest`, `CreationResponse`, `MaterialPurchaser`, `MaterialRemover`, `MaterialStock`, `UserMaterialRepository`, `GarmentPlan`, `MaterialNeed` |
| `ItemCategory` | Outil, décoration ou papier peint | `Item`, `ItemController`, `GameInstaller` |
| `Wallpaper` | Les huit papiers peints. `isFree()` : crème, sauge et rose sont gratuits, les autres s'achètent | `User`, `WorkshopRequest`, `WallpaperChanger` |
| `MaterialType` | Tissu, fil ou boutons. `getCapacityWith()` calcule la place selon les outils de la joueuse | `Material`, `MaterialController`, `MaterialPurchaser`, `GarmentPlanner`, `Workbench`, `UserMaterialRepository`, `GameInstaller` |
| `SewingStep` | Les sept étapes : coupe, piqûre, tricot, broderie, boutons, repassage, tissage | `Pattern`, `Creation`, `PatternResponse`, `CreationResponse`, `CompleteStepRequest`, `GameInstaller` |
| `Gender` | Femme ou homme | `Hero`, `Haircut`, `CreateHeroRequest`, `HeroResponse` |
| `Haircut` | Les dix coiffures, cinq par genre. `suits()` dit si une coiffure va avec un genre | `Look`, `Hero` |
| `HairColor`, `SkinTone`, `Outfit`, `Scarf` | Les couleurs : cinq de cheveux, quatre de peau, cinq de vêtement, cinq d’écharpe | `Look` |

### Exception

| Classe | Veut dire | Devient |
| --- | --- | --- |
| `EmailAlreadyUsedException` | Un compte existe déjà avec cet email | 409 |
| `ExpiredLinkException` | Le lien du mail est trop vieux, a été modifié, ou a déjà servi | 410 |
| `MailNotSentException` | Le serveur de mail ne répond pas | 503 |
| `UnconfirmedEmailException` | Le mot de passe est bon, mais l'adresse n'est pas confirmée | 403 |
| `HeroAlreadyCreatedException` | Le compte a déjà son personnage | 409 |
| `HaircutMismatchException` | Cette coiffure ne va pas avec le genre du personnage | 422 |
| `NotEnrolledException` | La joueuse ne suit pas le parcours de cette quête | 403 |
| `PlaceClosedException` | Les trois séries du jour sont faites, et il ne fait pas nuit | 409 |
| `RoundNotFinishedException` | On demande la nuit avant la fin de la tournée | 409 |
| `ShopClosedException` | On achète un outil ou de la déco la nuit | 409 |
| `CreationAlreadyFinishedException` | On veut abandonner un vêtement déjà fini | 409 |
| `NoExerciseException` | Il n'y a pas encore d'exercice ici | 404 |
| `SeriesInProgressException` | La série précédente n'est pas finie | 409 |
| `UnknownExerciseException` | Cette phrase n'est pas dans la série | 404 |
| `ExerciseAlreadyAnsweredException` | On a déjà répondu à cette phrase | 409 |
| `NothingToClaimException` | Cette phrase n’a pas de réponse rédigée | 409 |
| `UnknownChoiceException` | La réponse n'est pas un des quatre choix | 422 |
| `ItemAlreadyOwnedException` | L'outil est déjà acheté | 409 |
| `NotEnoughCoinsException` | Le solde est plus petit que le prix | 409 |
| `MaterialLockedException` | Il manque l'outil qui débloque cette matière | 409 |
| `StorageFullException` | Il n'y a pas assez de place pour cette quantité | 409 |
| `NotEnoughMaterialException` | Il manque du tissu, du fil ou des boutons dans cette couleur | 409 |
| `MissingButtonColorException` | Le modèle a des boutons, mais aucune couleur n'est choisie pour eux | 422 |
| `PatternLockedException` | Il manque l'outil qui débloque ce modèle | 409 |
| `WorkbenchFullException` | Il y a déjà trop de vêtements en cours | 409 |
| `UnknownFabricException` | Cette matière n'existe pas, ou n'est pas un tissu | 404 |
| `WallpaperNotOwnedException` | Le papier peint n'est pas encore acheté | 409 |
| `UnexpectedStepException` | Ce n'est pas l'étape à faire maintenant | 409 |
| `CreationNotFinishedException` | Le vêtement n'est pas fini, on ne peut pas le vendre | 409 |
| `CreationAlreadySoldException` | Le vêtement est déjà vendu | 409 |
| `NoClientException` | Aucune cliente n'attend | 409 |

### Command

| Classe | Rôle |
| --- | --- |
| `ImportExercisesCommand` | `app:exercises:import` : met à jour les textes et les phrases en base à partir des fichiers JSON, sans doublon et sans toucher aux comptes |
| `InstallGameCommand` | `app:game:install` : ajoute ce qui manque au jeu, sans rien effacer. Lancée à chaque mise en ligne |

### EventListener

| Classe | Rôle |
| --- | --- |
| `LoginFailureListener` | Donne leur propre code à deux refus de connexion : 429 après trop d'essais, 403 si l'adresse n'est pas confirmée |

### Security

| Classe | Rôle |
| --- | --- |
| `ConfirmedEmailChecker` | À la connexion, après le mot de passe, refuse un compte pas encore confirmé |

### DataFixtures

| Classe | Rôle |
| --- | --- |
| `AppFixtures` | Vide la base, puis appelle `GameInstaller`. **Tout est effacé**, comptes compris. Seulement en développement |

## Front : `frontend/src`

### À la racine

| Fichier | Rôle |
| --- | --- |
| `main.tsx` | Démarre React avec le routeur, `AuthProvider` et `SoundProvider` |
| `App.tsx` | Affiche la barre du haut, et déclare les routes |
| `index.css` | Les couleurs, la police, les boutons et les formulaires |
| `test-setup.ts` | Ajoute aux tests ce que le faux navigateur jsdom ne sait pas faire : défiler, ouvrir une bulle, et dire si la joueuse veut moins d'animations (oui, donc les textes s'affichent d'un coup) |

### api

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `auth.ts` | `register()`, `login()`, `fetchMe()` : appelle l'API et traduit les erreurs en messages | `RegisterPage`, `AuthProvider` |
| `json.ts` | `sendJson()` : envoie du JSON à l'API | `auth.ts`, `password.ts`, `confirmation.ts` |
| `confirmation.ts` | `confirmEmail()`, `askConfirmationMail()` : confirme le compte, ou redemande le mail | `ConfirmEmailPage`, `ConfirmationNotice` |
| `password.ts` | `askNewPassword()`, `changePassword()` : demande le lien du mail, puis enregistre le nouveau mot de passe | `ForgotPasswordPage`, `ResetPasswordPage` |
| `progress.ts` | `fetchProgress()` : où en est la joueuse, thème par thème | `useProgress` |
| `words.ts` | `fetchWords()`, `saveWord()`, `updateWord()`, `removeWord()` : les mots du carnet | `NotebookProvider` |
| `authFetch.ts` | Envoie une requête avec le token de la joueuse connectée, et du JSON si besoin | `quests.ts`, `series.ts`, `items.ts`, `materials.ts`, `workshop.ts`, `sewing.ts`, `tutorial.ts` |
| `tutorial.ts` | `fetchTutorial()` | `useTutorial` |
| `hero.ts` | Crée le personnage, ou change son prénom et son apparence | `WelcomePage`, `HeroDialog` |
| `quests.ts` | `fetchQuests()` | `useQuests`, `useSeries` |
| `series.ts` | `fetchSeries()`, `startSeries()`, `answerExercise()`, `claimAnswer()` | `useSeries` |
| `items.ts` | `fetchItems()`, `buyItem()` | `useShop`, `useWorkshop`, `useCreation` |
| `workshop.ts` | `fetchWorkshopItems()`, `fetchWorkshop()`, `moveItem()`, `changeWallpaper()` | `useWorkshop` |
| `materials.ts` | `fetchMaterials()`, et `changeStock()` pour acheter, vendre ou jeter | `useMaterials`, `useSewing` |
| `sewing.ts` | `fetchPatterns()`, `fetchCreations()`, `startCreation()`, `buySupplies()`, `completeStep()`, `sellCreation()` | `useSewing`, `useCreation`, `StepGame` |

### auth

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `AuthContext.ts` | Décrit ce qui est partagé, et donne `useAuth()` pour y accéder | `Topbar`, `LoginPage`, `RegisterPage`, `RequireAuth`, `ExercisePage`, `ShopPage`, `WorkshopPage` |
| `AuthProvider.tsx` | Garde la joueuse connectée, et fournit `signIn`, `signOut`, `updateCoins` et `updateHero` | `main.tsx` |
| `RequireAuth.tsx` | Montre l’accueil si personne n’est connecté, et Lucette si le compte n’a pas encore de personnage | `App` |

### hooks

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `useQuests.ts` | Charge les quêtes d'un parcours et garde le message d'erreur | `VillagePage` |
| `useSeries.ts` | Charge la série d'un lieu, en commence une, envoie les réponses, et dit quelle phrase afficher. `isAtWelcome` dit si on est à l'accueil du lieu, `isNight` si la série n'est plus payée, `hasNothingToDo` si le lieu n'a rien à proposer. Avec `showsCorrections` à faux, passe à la suite sans corriger | `ExercisePage` |
| `useDay.ts` | Dit s'il fait nuit et quels lieux manquent, laisse tomber la nuit, et dit si elle vient de tomber ici (`isNightFalling`) | `VillagePage`, `ShopPage`, `WorkshopPage`, `SewingGamePage`, `LessonsPage` |
| `useGarments.ts` | Charge les vêtements ; en vend un, ou en abandonne un | `WorkshopPage` |
| `useProgress.ts` | Charge le carnet | `ProgressSection` |
| `useTutorial.ts` | Charge les étapes du tutoriel. En cas de panne, ne dit rien : on joue sans | `VillagePage` |
| `useTypewriter.ts` | Fait apparaître un texte peu à peu : `said`, `unsaid`, `isTalking` et `finish()` | `Speech` |
| `useRecording.ts` | Lit un enregistrement : lecture, pause, vitesse, position, volume, et combien de fois il est allé au bout | `RadioScene`, `ExerciseDocument` |
| `useMicrophone.ts` | Enregistre la voix dans le navigateur, sans rien envoyer | `SpeakAloud` |
| `useShop.ts` | Charge les outils, en achète un et garde le message d'erreur | `ShopPage` |
| `useLandscape.ts` | Sur téléphone, le choix de jouer couché ou debout, retenu d'une partie à l'autre | `StepGame` |
| `useMaterials.ts` | Charge les matières et la place ; en achète, en vend ou en jette ; met le stock à jour. `reload()` le relit | `MaterialAisle`, `WorkshopPage` |
| `useWorkshop.ts` | Charge l'atelier ; achète, pose ou range un objet ; change le papier peint. Donne les papiers peints à part des meubles | `WorkshopPage`, `DecorAisle` |
| `useSewing.ts` | Charge les modèles et les matières ; commence un vêtement, ou achète ce qui manque, puis recharge le stock | `SewingPanel` |
| `useCreation.ts` | Charge un vêtement à partir de son `id`, et les outils de la joueuse | `SewingGamePage` |

### village

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `places.ts` | Les douze lieux : nom, texte, position de la porte, zone cliquable et, si on peut y entrer, `path`, l'adresse de sa page | `VillagePage`, `VillageMap`, `DialogBox`, `exits.ts`, `useSeries`, `Quest.ts` |
| `course.ts` | `COURSE_CODE` : le parcours joué, `fr-c1` | `VillagePage`, `useSeries` |
| `lastDay.ts` | La dernière journée connue : un écran s'ouvre directement de jour ou de nuit | `useDay`, `useSeries`, `AuthProvider` |
| `exits.ts` | `getExits()` : les sorties d'une page, d'après son adresse. Le village, et un raccourci entre l'atelier et la mercerie | `Topbar` |
| `hosts.ts` | `getHost()` : qui parle devant un lieu | `DialogBox` |
| `clock.ts` | `getHandPixels()` : les pixels d'une aiguille à une heure donnée | `PixelClock` |
| `findRoute.ts` | Calcule les points de passage entre deux portes | `useWalk` |
| `useWalk.ts` | Fait avancer l'héroïne d'un point à l'autre | `VillagePage` |

Dix lieux correspondent à l'enum `Place` du back. Les deux autres, l'atelier et la mercerie, n'existent que côté React pour l'instant : ils n'ont pas d'activité. On peut entrer dans les lieux qui ont un `path` : aujourd'hui, tous.

### hero

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `looks.ts` | Toutes les options d'apparence, avec leur nom et leurs couleurs, et l'apparence de départ | `drawHero.ts`, `HeroEditor`, `WelcomePage`, `HeroContext.ts` |
| `layers.json` | Les calques du personnage : une lettre par pixel, « cheveux » ou « écharpe », jamais une couleur | `drawHero.ts` |
| `drawHero.ts` | `drawPortrait()` et `drawSprite()` : empilent les calques et mettent les couleurs | `HeroProvider`, `HeroPortrait`, `HeroEditor` |
| `HeroProvider.tsx` | Donne le personnage à toutes les pages, et son image aux décors avec `--hero-sprite` | `RequireAuth` |
| `HeroContext.ts` | `useHero()` donne le personnage et son portrait | `Speech`, `DialogBox`, `VillagePage` |
| `personalize.ts` | Remplace `{name}` par le prénom et choisit entre `{arrivée\|arrivé}` | `Speech` |
| `name.ts` | Les règles du prénom, les mêmes que dans l'API | `WelcomePage`, `HeroDialog` |

### tutorial

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `guide.ts` | `GUIDE` : Lucette la mercière, qui accueille les nouvelles joueuses. La nuit, elle est en robe de chambre | `EntranceForm`, `VillagePage`, `hosts.ts` |
| `steps.ts` | `TUTORIAL_STEPS` : le texte et le lieu des quatre étapes ; `getNextStep()` : la première qui manque | `VillagePage`, `TutorialNotice` |
| `welcome.ts` | Ce que dit Lucette à l’arrivée, et ce qu’on lui répond | `WelcomePage` |

### exercises

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `ExerciseGame.ts` | Les types : `ExerciseGame`, tout ce qui change d'un lieu à l'autre ; `Host`, l'habitant ; `Night`, ce qui se passe quand le lieu est fermé ; `SceneProps`, ce que reçoit un décor ; `isTraining()` : s'entraîne-t-on sans être payé ? ; `getPortrait()` : le visage de jour ou de nuit | `bridge.ts`, `market.ts`, `cafe.ts`, `library.ts`, `gazette.ts`, `mill.ts`, `stage.ts`, `radio.ts`, `field.ts`, `academy.ts`, `games.ts`, `ExercisePage`, `village/hosts.ts`, `SeriesResult`, `BridgeScene`, `MarketScene`, `CafeScene`, `LibraryScene`, `GazetteScene`, `MillScene`, `StageScene`, `RadioScene`, `FieldScene`, `AcademyScene` |
| `games.ts` | `GAMES` : la liste des lieux d'exercices. Chacun a sa route | `App`, `DialogBox`, `hosts.ts` |
| `sentence.ts` | Le format des phrases : `parseSentence` les découpe, `getCorrectedSentence` écrit la correction | `ExerciseCard`, `CorrectionCard` |
| `bridge.ts` | `BRIDGE` : Basile le charpentier, son histoire, ses règles et le décor du pont | `games.ts` |
| `market.ts` | `MARKET` : Odette la marchande de mots, son histoire, ses règles et le décor du marché | `games.ts` |
| `cafe.ts` | `CAFE` : Marius le patron, son histoire, ses règles et le décor du café | `games.ts` |
| `library.ts` | `LIBRARY` : Colette la bibliothécaire, son histoire, ses règles et le décor de la bibliothèque | `games.ts` |
| `gazette.ts` | `GAZETTE` : Solange la rédactrice en chef, son histoire, ses règles et le décor de la gazette | `games.ts` |
| `mill.ts` | `MILL` : Firmin le meunier, son histoire, ses règles et le décor du moulin | `games.ts` |
| `stage.ts` | `STAGE` : Séraphine la souffleuse, son histoire, ses règles et le décor de l'estrade | `games.ts` |
| `radio.ts` | `RADIO` : Rosalie la preneuse de son, son histoire, ses règles et le studio | `games.ts` |
| `field.ts` | `FIELD` : Gaspard le jardinier, son histoire, ses règles, ce qu'il dit quand il n'y a rien à réviser, et le décor du champ | `games.ts` |
| `academy.ts` | `ACADEMY` : Hortense la présidente du jury, son histoire, ses règles et la salle d'examen | `games.ts` |
| `exam.ts` | `EXAM_PARTS` : les quatre épreuves et leurs lieux ; `gradeExam()` : les notes sur 25, où l'essai vaut la moitié de l'écrit, le total et le résultat | `AcademyScene`, `ExamResult` |
| `essay.ts` | `countWords()` : les mots d'un essai ; le brouillon gardé dans le navigateur ; la copie blanche | `EssayEditor`, `EssayReview` |
| `transcript.ts` | Le format d’une émission : `parseTurn()` sépare le nom et la réplique | `RadioShow` |
| `listening.ts` | `getRhythm()` : le temps pour lire et pour répondre, selon le nombre de questions ; `getQuestions()` : celles d’une émission | `ExamPlayer`, `RadioScene`, `AcademyScene`, `FieldScene` |
| `reading.ts` | `getDocumentName()` : le nom de l'onglet qui montre le document, selon le lieu | `ExercisePage` |
| `explanation.ts` | `parseExplanation()` : sépare l'explication et les lignes « ✗ autre réponse : raison » | `Explanation`, `learnedWord.ts` |
| `learnedWord.ts` | `getLearnedWords()` : les mots qu'une phrase corrigée apprend, avec leur explication, leur phrase et leur lieu | `KeepWords` |
| `newspaper.ts` | Le format d’un article : `parseArticle()` sépare le titre, la signature et le texte | `GazetteFile` |
| `time.ts` | `formatTime()` : 65 secondes s’écrivent 1:05 | `Countdown`, `FreePlayer` |

### dictionary

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `text.ts` | `normalize()`, `getWords()`, `getSpellings()` : met un texte sous la forme où il est rangé | tout le dossier |
| `buckets.ts` | `loadBucket()` : calcule le numéro du fichier d'un mot, et ne le charge qu'une fois | `lookUp.ts` |
| `matchExpression.ts` | Retrouve une expression dans une phrase, même conjuguée | `lookUp.ts` |
| `lookUp.ts` | `lookUp()` : les sens d'un mot, et les expressions de la phrase qui passent par lui | `WordCard` |

### notebook

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `NotebookProvider.tsx` | Garde les mots du compte connecté, et dit si le carnet ou une fiche est ouvert | `App` |
| `NotebookContext.ts` | `useNotebook()` : lire les mots, ouvrir le carnet, garder, modifier, retirer. Sans provider, un carnet vide | `Topbar`, `WordPicker`, `WordCard`, `KeepWordButton`, le carnet |
| `selection.ts` | `readSelection()` : le mot sélectionné, sa phrase, son lieu (`data-place`), et si la question attend encore sa réponse | `WordPicker` |
| `senses.ts` | `listSenses()` : les sens à proposer, l'explication de l'exercice en premier ; `CONNECTOR`, la nature des connecteurs | `WordCard`, `wordFilter.ts`, `learnedWord.ts` |
| `wordFilter.ts` | `WordFilter` (nature, état, lieu, recherche ; `null` = tous) ; `filterWords()` les combine, `getKind()` dit vocabulaire, expression ou connecteur | `WordSection`, `WordList`, `WordFilters` |
| `highlight.ts` | `findExpression()` : coupe la phrase autour du mot, pour le surligner | `WordPages` |

### progress

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `chapters.ts` | Les huit catégories du carnet : lieu, couleurs, et nom français de chaque thème | `ProgressWall`, `ProgressPanel`, `ProgressSection` |
| `themes.ts` | Trier les thèmes, les compter par état, trouver le prochain à travailler | `ProgressWall`, `ProgressPanel`, `ProgressBar` |

### lessons

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `lessons.ts` | Les sept fiches de méthode, avec leur exemple, leurs sources et le lieu où s'entraîner | `LessonsPage`, `library.ts` |

### sound

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `SoundBox.ts` | La boîte à musique : joue un air en boucle, un bruitage, quelques notes, ou l'accompagnement d'un jeu. Seul fichier qui parle à la Web Audio API | `SoundProvider` |
| `SoundProvider.tsx` | Crée la boîte au premier geste, change de volumes avec la joueuse, et met le son en pause quand l'onglet est caché | `main.tsx` |
| `SoundContext.ts` | `useSound()` donne accès au son, `useMusic()` choisit l'air de la page, `useQuietMusic()` baisse la musique pendant une écoute. Sans `SoundProvider`, tout est muet | `Topbar`, `SettingsBubble`, `Speech`, `StepGame`, `MiniGameCanvas`, `RadioShow`, `useRecording`, `useSeries`, `Entrance`, les pages |
| `tunes.ts` | `TUNES` : les quinze airs, avec leur mélodie, leurs accords, leurs instruments et leur accompagnement | `SoundBox` |
| `instruments.ts` | `INSTRUMENTS` : les vingt-quatre instruments, décrits par leurs harmoniques et leur façon d’arriver et de s’éteindre | `SoundBox`, `tunes.ts`, `score.ts` |
| `score.ts` | `writeScore()` : transforme un air écrit en notes à jouer, avec son accompagnement. Et le type `Note` | `SoundBox`, `effects.ts`, `weaving/song.ts`, `MiniGame.ts` |
| `notes.ts` | Le nom d'une note ou d'un accord donne sa hauteur, puis sa fréquence | `score.ts`, `SoundBox`, `weaving/song.ts` |
| `effects.ts` | `EFFECTS` : les sept bruitages, de tout petits airs | `SoundBox` |
| `volumes.ts` | Lit et enregistre les volumes de chaque joueuse dans le navigateur. Sans compte connecté, le volume normal | `SoundProvider` |

### ambience

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `ambiences.ts` | Ce qui bouge dans chaque lieu, où et combien. La nuit, les lucioles sortent près des lieux en plein air | `Ambience` |
| `particles.ts` | `PARTICLES` : une fonction pure par particule (pétale, fumée, reflet…), qui donne ses pixels à un instant donné | `Ambience` |

### shop

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `goods.ts` | Pour chaque code d'outil : son image et sa place dans la boutique, en pourcentages | `ShopRoom`, `ItemList`, `ItemDetails`, `ShopPage`, `Item.ts`, `furniture.ts` |
| `colors.ts` | Les quatorze couleurs : code, nom affiché et teinte ; `getColor()` en retrouve une par son code | `MaterialAisle`, `ColorPicker`, `MaterialIcon`, `GarmentIcon`, `drawCutting.ts`, `drawStitching.ts`, `drawKnitting.ts`, `drawButtons.ts`, `drawIroning.ts`, `drawEmbroidery.ts`, `useMaterials`, `needs.ts`, `materials.ts`, `Material.ts`, `Sewing.ts` |
| `storage.ts` | `countStock()` : le stock d'une matière ; `countStored()` : le total rangé pour un type | `MaterialAisle`, `StoragePanel`, `purchase.ts` |

L'API donne le nom, le prix et l'effet ; React donne l'image et la place. Le `code` fait le lien. Un nouvel outil doit donc être ajouté des deux côtés. C'est pareil pour une couleur : `Color.php` et `colors.ts` doivent rester identiques.

### workshop

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `furniture.ts` | Chaque meuble, du fond de la pièce vers l'avant : image et place dans l'atelier | `WorkshopRoom`, `FurnitureList`, `WorkshopItem.ts` |
| `wallpapers.ts` | Les papiers peints : nom, couleur du bouton et image de la pièce ; `FREE_WALLPAPERS`, les gratuits | `WorkshopRoom`, `WallpaperPicker`, `WallpaperList`, `WorkshopPage`, `useWorkshop`, `api/workshop.ts`, `WorkshopItem.ts` |
| `corners.ts` | Les cinq onglets de l'atelier : code, nom et image, et ceux qu'un lien peut ouvrir | `WorkshopPage`, `WorkshopRoom` |
| `storage.ts` | Où se range chaque modèle (cintre, patère, étagère, tapis de coupe), et `getSpot()`, sa place dans le décor | `GarmentRack` |
| `shelf.ts` | `listCoupons()` : un coupon par tissu en stock, trente au plus ; `getPlace()` : la place de chacun sur les planches | `ShelfStock` |
| `needs.ts` | `getNeeds()` : les matières qu'il faut ; `countSpools()` : le nombre de bobines ; `hasButtons()` : si le modèle a des boutons ; `getObstacle()` : ce qui empêche de commencer, ou `null` | `SewingPanel`, `purchase.ts` |
| `purchase.ts` | `getPurchase()` : le prix des matières qui manquent, et ce qui empêche de les acheter | `SewingPanel` |
| `steps.ts` | Le nom français de chaque étape, et `listSteps()` pour les écrire à la suite | `SewingPanel`, `GarmentsPanel`, `StepGame`, `GarmentIcon`, `flaws.ts`, `games.ts`, `Sewing.ts` |
| `flaws.ts` | `getFlaws()` : les étapes ratées d'un vêtement, avec un petit ou un gros défaut | `GarmentsPanel`, `SewingGamePage`, `GarmentIcon`, `SewingScene` |
| `quality.ts` | `getQualityLevel()` : le niveau d'un vêtement fini, avec son titre, son commentaire et ce que dit la cliente | `GarmentsPanel`, `SewingGamePage`, `SewingScene`, `QualityEffect` |

Les images des outils sont reprises de `goods.ts`. Un papier peint s'ajoute des deux côtés : `Wallpaper.php` et `wallpapers.ts`, avec une ligne dans la table `item` s'il est payant. Une étape de couture aussi : `SewingStep.php` et `steps.ts`.

### pwa

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `installPrompt.ts` | `installPrompt` : garde la proposition d'installation du navigateur, et prévient ceux qui s'y abonnent | `main.tsx`, `InstallButton` |
| `device.ts` | `isInstalled()` : le jeu est-il déjà une appli ? `isFullscreenApp()` : le système cache-t-il déjà ses barres ? `isAppleMobile()` : est-ce un iPhone ou un iPad ? | `InstallButton`, `fullscreen.ts` |
| `fullscreen.ts` | `fullscreen` : passe en plein écran au premier toucher, retient le choix, et prévient ceux qui s'y abonnent | `main.tsx`, `FullscreenButton` |

### minigames

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `MiniGame.ts` | L'interface `MiniGame` : ce que tout mini-jeu doit savoir faire, et `music`, facultatif, pour un jeu de rythme. Et `GameOptions` : le vêtement, si la joueuse a l'outil, et de quoi jouer des notes | `MiniGameCanvas`, `games.ts`, `CuttingGame`, `StitchingGame`, `KnittingGame`, `ButtonsGame`, `IroningGame`, `EmbroideryGame`, `WeavingGame`, `difficulty.ts` |
| `games.ts` | `GAMES` : pour chaque étape, les règles à afficher, la grosse erreur à éviter, l'outil qui aide, et `create()`, qui crée une partie | `SewingGamePage`, `StepGame` |
| `pixels.ts` | De quoi dessiner en gros pixels : rectangle, disque, ligne, couleur plus claire ou plus foncée, et `getBandColor()`, la couleur d'une bande à suivre | `drawCloth.ts`, `drawCutting.ts`, `drawStitching.ts`, `drawKnitting.ts`, `drawButtons.ts`, `drawIroning.ts`, `drawEmbroidery.ts`, `drawWeaving.ts` |
| `difficulty.ts` | `getDifficulty()` : la vitesse et la marge d'une partie, selon le tissu, le vêtement et l'outil ; `getLevel()` : la même chose en un niveau de 1 à 10 ; `ratePrecision()` : une note de 0 à 1 selon la distance ; `RANDOM_TEMPOS` : le petit hasard de vitesse | Les sept jeux, `buttonRow.ts`, `folds.ts`, `draft.ts`, `DifficultyMeter` |
| `score.ts` | `getScore()` : la note sur 100, bloquée à 49 après une grosse erreur et jamais sous 50 sinon ; `countMissed()` et `isBotched()` : compter les gestes ratés, et dire s'il y en a trop | Les sept jeux, `StepGame` |
| `drawCloth.ts` | Dessine un coupon et le motif de son tissu, qui peut défiler | `drawCutting.ts`, `drawStitching.ts`, `drawButtons.ts`, `drawIroning.ts`, `drawEmbroidery.ts` |
| `cutting/CuttingGame.ts` | Les règles de la coupe : avancer sur le trait, compter le temps, calculer la note | `games.ts` |
| `cutting/outlines.ts` | `getOutline()` : le trait à suivre pour chaque modèle, en points espacés de deux pixels | `CuttingGame` |
| `cutting/drawCutting.ts` | Dessine le tissu, le trait, la coupe et les ciseaux | `CuttingGame` |
| `stitching/StitchingGame.ts` | Les règles de la piqûre : le tissu avance, on garde la ligne sous l'aiguille | `games.ts` |
| `stitching/seam.ts` | `getSeam()` : la longueur et la forme de la ligne de chaque vêtement, retournée une fois sur deux | `StitchingGame` |
| `stitching/drawStitching.ts` | Dessine la table, le tissu, la ligne, les points et la machine | `StitchingGame` |
| `knitting/KnittingGame.ts` | Les règles du tricot : on guide l'aiguille dans les quatre gestes de chaque maille, et on rattrape celle qui file | `games.ts` |
| `knitting/chart.ts` | `getChart()` : la grille à suivre, avec un motif tiré au sort parmi ceux du vêtement | `KnittingGame`, `gesture.ts`, `drawKnitting.ts` |
| `knitting/gesture.ts` | `GESTURES` : les quatre gestes d'une maille endroit et d'une maille envers, avec leur place et leur flèche | `KnittingGame`, `drawKnitting.ts` |
| `knitting/drawKnitting.ts` | Dessine les deux aiguilles, l'ouvrage, la pelote, les ronds à suivre, la grille et la maille qui file | `KnittingGame` |
| `buttons/ButtonsGame.ts` | Les règles des boutons : l'aiguille va et vient, on pique quand elle passe sur le trou jaune | `games.ts` |
| `buttons/buttonRow.ts` | `getButtonRow()` : les boutons de chaque vêtement et leurs trous, avec une place et un petit écart de vitesse tirés au sort | `ButtonsGame` |
| `buttons/drawButtons.ts` | Dessine le tissu, les boutons, le fil, l'aiguille et le nombre de boutons finis | `ButtonsGame` |
| `ironing/IroningGame.ts` | Les règles du repassage : on garde appuyé pour chauffer, on lâche dans la zone verte | `games.ts` |
| `ironing/folds.ts` | `getFolds()` : les plis de chaque vêtement, avec une chaleur et un petit écart de vitesse tirés au sort | `IroningGame` |
| `ironing/drawIroning.ts` | Dessine le tissu et ses plis, le fer, la vapeur, la jauge de chaleur, le tissu roussi et les brûlures | `IroningGame` |
| `embroidery/EmbroideryGame.ts` | Les règles de la broderie : on mémorise un motif, puis on le refait en points de croix | `games.ts` |
| `embroidery/motifs.ts` | `getMotif()` : le motif symétrique de chaque vêtement, tiré au sort ligne par ligne | `EmbroideryGame`, `grid.ts`, `drawEmbroidery.ts` |
| `embroidery/grid.ts` | La place de la grille, et `getCellAt()` : la case sous le doigt | `EmbroideryGame`, `drawEmbroidery.ts` |
| `embroidery/drawEmbroidery.ts` | Dessine le tambour, la grille, les croix, le temps pour mémoriser et les erreurs | `EmbroideryGame` |
| `weaving/WeavingGame.ts` | Les règles du tissage : comparer chaque geste au rythme attendu, jouer sa note ou une fausse note, calculer la note | `games.ts` |
| `weaving/draft.ts` | `getDraft()` : la pédale de chaque rang, avec un motif tiré au sort | `WeavingGame` |
| `weaving/song.ts` | `writeSong()` : transforme le carton en musique, avec les gestes attendus d'un côté et l'accompagnement de l'autre | `WeavingGame`, `drawWeaving.ts` |
| `weaving/fabrics.ts` | `getFeel()` : le rythme de chaque pédale dans chaque tissu, et l'épaisseur du fil | `WeavingGame`, `song.ts` |
| `weaving/drawWeaving.ts` | Dessine le métier, le tissu, la navette, le peigne, le décompte, les gestes qui descendent vers la ligne et les trois commandes | `WeavingGame` |

### components

Chaque composant a son dossier, avec son CSS.

| Fichier | Rôle | Utilisé par |
| --- | --- | --- |
| `VillageMap/VillageMap.tsx` | Affiche la carte, les lieux cliquables, les repères de quête, la flèche du tutoriel, l'horloge et l'héroïne | `VillagePage` |
| `DialogBox/DialogBox.tsx` | L'habitant du lieu choisi présente sa quête, avec son gain et les tickets du jour. « En chemin… », puis « Entrer » à l'arrivée. Si le lieu est fermé, un bouton grisé et la porte de nuit. À la mercerie, la nuit, une sonnette | `VillagePage` |
| `RoomLayout/RoomLayout.tsx` | La mise en page d'une pièce : l'image à gauche avec ses petites animations, le panneau à droite et, avec `help`, une aide à côté du titre. Avec `isNight`, la lumière baisse, ou suit la variable `--night-light` du décor. Avec `reading`, le document et le panneau ont chacun leur onglet sur téléphone | `ExercisePage`, `ShopPage`, `WorkshopPage`, `StepGame`, `SewingGamePage` |
| `PagedText/PagedText.tsx` | Sur téléphone, un long texte à tourner page par page. Sur grand écran, il ne change rien | `DocumentPage`, `RadioShow`, `GazetteFile`, `LessonsPage` |
| `Ambience/Ambience.tsx` | Dessine les petites choses qui bougent par-dessus un décor, douze fois par seconde | `RoomLayout`, `VillageMap` |
| `InfoBubble/InfoBubble.tsx` | Le bouton « ? », avec un texte si on en donne un (`label`), et la bulle qu'il ouvre. Avec `opensAtStart`, elle s'ouvre toute seule | `ExercisePage`, `VillagePage` |
| `Topbar/Topbar.tsx` | La barre du haut : le titre, les sorties du lieu, le solde et les réglages. Rien tant qu'on n'est pas connectée. Un bruit de pièces quand le solde change | `App` |
| `SettingsBubble/SettingsBubble.tsx` | Les réglages : volume de la musique et des bruitages, tout couper, et la déconnexion | `Topbar` |
| `HeroEditor/HeroEditor.tsx` | Le miroir : le personnage en grand et en petit, et toutes ses options | `WelcomePage`, `HeroDialog` |
| `HeroDialog/HeroDialog.tsx` | La fenêtre « Mon personnage », ouverte depuis les réglages | `Topbar` |
| `HeroPortrait/HeroPortrait.tsx` | Le visage du personnage, dessiné d’après son apparence | `HeroEditor` |
| `OptionPicker/OptionPicker.tsx` | Une rangée de choix, avec une couleur ou un nom | `HeroEditor` |
| `Entrance/Entrance.tsx` | L'entrée du village : le décor de jour ou de nuit, et le logo | `HomePage`, `EntranceForm` |
| `EntranceForm/EntranceForm.tsx` | Le cadre des formulaires d'avant le jeu : Lucette, l'envoi, le chargement, l'erreur et les liens | `LoginPage`, `RegisterPage`, `ForgotPasswordPage`, `ResetPasswordPage` |
| `ConfirmationNotice/ConfirmationNotice.tsx` | « Presque fini ! » : le compte attend son lien, et on peut le redemander | `RegisterPage`, `LoginPage` |
| `FullscreenButton/FullscreenButton.tsx` | « Plein écran », ou en sortir. Caché si le jeu prend déjà tout l'écran | `SettingsBubble` |
| `InstallButton/InstallButton.tsx` | « Installer le jeu ». Sur iPhone, montre où toucher. Caché si c'est déjà fait | `SettingsBubble` |
| `Notebook/NotebookLayer.tsx` | Affiche par-dessus la page ce qui est ouvert : le bouton « Garder », la fiche d'un mot, le carnet | `App` |
| `Notebook/Notebook.tsx` | Le carnet : ses deux onglets et son bouton « Fermer » | `NotebookLayer` |
| `Notebook/WordSection.tsx`, `ProgressSection.tsx` | Les deux onglets : les mots enregistrés, et les progrès par thème | `Notebook` |
| `WordBook/WordBook.tsx` | Le livre à feuilleter, ou le mode d'emploi quand il est vide | `WordSection` |
| `WordBook/WordPages.tsx` | Une double page : le mot, sa phrase, et la définition sous son rabat | `WordBook` |
| `WordList/WordList.tsx` | La recherche, les filtres et la liste des mots | `WordSection` |
| `WordList/WordFilters.tsx` | Les filtres, avec le nombre de mots que chacun montrera | `WordList` |
| `WordList/FilterRow.tsx` | Une rangée de boutons dont un seul est choisi | `WordFilters` |
| `WordPicker/WordPicker.tsx` | Le bouton « Garder » qui apparaît quand un mot est sélectionné | `NotebookLayer` |
| `WordCard/WordCard.tsx` | La fiche d'un mot : choisir un sens, ou écrire le sien | `NotebookLayer` |
| `WordCard/DictionaryLinks.tsx` | La source des définitions, et le lien vers le CNRTL | `WordCard` |
| `KeepWordButton/KeepWordButton.tsx` | Un bouton pour garder un mot, qui devient « Dans mon carnet » | `KeepWords` |
| `KeepWordButton/KeepWords.tsx` | Après une correction : le mot à garder, les autres réponses, ou comment sélectionner un mot | `ExerciseCard`, `CorrectionCard` |
| `OfflineNotice/OfflineNotice.tsx` | Prévient quand Internet est coupé | `App` |
| `UpdateNotice/UpdateNotice.tsx` | Une nouvelle version est prête : la joueuse choisit quand recharger la page | `App` |
| `PasswordField/PasswordField.tsx` | Un mot de passe, avec un bouton pour le voir ou le cacher | `LoginPage`, `NewPassword` |
| `NewPassword/NewPassword.tsx` | Un mot de passe à choisir et sa confirmation, comparés à chaque lettre | `RegisterPage`, `ResetPasswordPage` |
| `TutorialNotice/TutorialNotice.tsx` | L'étoile du tutoriel et le nombre d'étapes qui restent. Un clic ouvre la fiche, avec « M'y conduire » | `VillagePage` |
| `PixelClock/PixelClock.tsx` | Les aiguilles d'une horloge, à l'heure de l'ordinateur | `VillageMap`, `AcademyScene` |
| `DailyTickets/DailyTickets.tsx` | Un ticket par série payée du jour, gris s'il est utilisé | `DialogBox`, `ExercisePage`, `SeriesResult` |
| `RuleList/RuleList.tsx` | Les règles d'un jeu, présentées comme une liste d'étapes | `ExercisePage`, `StepGame` |
| `Speech/Speech.tsx` | Un personnage qui parle : son portrait, son nom, son métier, et le texte qui s'écrit dans une bulle. Un clic affiche tout. `isNight` choisit le portrait de nuit | `ExercisePage`, `SeriesResult`, `DialogBox` |
| `CorrectionCard/CorrectionCard.tsx` | Une question corrigée, dans son cadre : ta réponse, la bonne si besoin, et l'explication | `SeriesResult` |
| `BridgeScene/BridgeScene.tsx` | Le pont vu de côté : une planche solide par bonne réponse, une rafistolée par erreur, et l'héroïne qui avance | `bridge.ts` |
| `MarketScene/MarketScene.tsx` | Le marché : un client par phrase, à l'étal bleu (DALF) ou orange (entre amis). Il repart avec un panier plein, ou laisse une tomate écrasée en cas d'erreur | `market.ts` |
| `CafeScene/CafeScene.tsx` | Le café : trois tables, un habitué par phrase. Une bonne réponse sert sa tasse, une erreur la renverse. L'héroïne va à la table de celui qui parle | `cafe.ts` |
| `LibraryScene/LibraryScene.tsx` | La bibliothèque : l'étagère, avec un livre debout par bonne réponse et un livre couché par erreur, et le texte sur le bureau | `library.ts` |
| `LibraryShelves/LibraryShelves.tsx` | Le mur de la bibliothèque : l’étagère, la fenêtre et le chat | `LibraryScene`, `LessonsPage` |
| `GazetteScene/GazetteScene.tsx` | La gazette : la une, avec un article par bonne réponse et une tache d'encre par erreur, et les articles sur le bureau | `gazette.ts` |
| `MillScene/MillScene.tsx` | Le moulin : un sac plein par bonne réponse, un sac percé par erreur. Les ailes tournent si la dernière réponse est juste. À droite, l'essai qui s'écrit | `mill.ts` |
| `EssaySheet/EssaySheet.tsx` | Le sujet d’essai, et une ligne de plus à chaque réponse | `MillScene` |
| `StageScene/StageScene.tsx` | L'estrade : six personnes dans le public. Une bonne réponse en fait applaudir une, une erreur l'endort | `stage.ts` |
| `SpeakAloud/SpeakAloud.tsx` | Le micro de l’estrade : dire la phrase, puis se réécouter | `stage.ts` |
| `RadioScene/RadioScene.tsx` | La radio : le studio, avec une bobine rangée par bonne réponse et une bande emmêlée par erreur, et l'émission sur le bureau | `radio.ts` |
| `RadioShow/RadioShow.tsx` | Une émission ou une vidéo : qui parle et de quoi, l'écoute comme à l'examen, puis libre, le texte à la fin ou sur demande, et les droits | `RadioScene`, `ExerciseDocument` |
| `ExamPlayer/ExamPlayer.tsx` | L’écoute comme au DALF : les questions, le compte à rebours, une seule écoute, sans retour en arrière | `RadioShow` |
| `FreePlayer/FreePlayer.tsx` | L’écoute libre : pause, ralenti, et retour de cinq secondes | `RadioShow` |
| `VolumeSlider/VolumeSlider.tsx` | Le volume de l’émission : un curseur, et deux boutons pour monter ou baisser | `ExamPlayer`, `FreePlayer` |
| `RadioVideo/RadioVideo.tsx` | Une vidéo de YouTube, dans son lecteur sans cookie avant la lecture | `RadioShow` |
| `Countdown/Countdown.tsx` | Un compte à rebours, qui prévient à la fin | `ExamPlayer` |
| `GazetteFile/GazetteFile.tsx` | Un dossier de la gazette : ses trois articles, avec un onglet par document | `GazetteScene`, `ExerciseDocument` |
| `FieldScene/FieldScene.tsx` | Le champ : une pousse par erreur, une récolte si elle est corrigée, de l'herbe sinon. Le texte de la question se pose au-dessus | `field.ts` |
| `ExerciseDocument/ExerciseDocument.tsx` | Le texte d'un exercice venu d'un autre lieu, présenté comme dans ce lieu | `FieldScene`, `AcademyScene` |
| `AcademyScene/AcademyScene.tsx` | L'académie : un vitrail par épreuve, un carreau par question, colorés seulement à la fin | `academy.ts` |
| `ExamResult/ExamResult.tsx` | Le relevé de notes : le total sur 100, les quatre notes sur 25, et si le diplôme est obtenu | `SeriesResult` |
| `DeskLayout/DeskLayout.tsx` | Une pièce où l'on lit : le mur en haut (`wall`), le bureau en bas, et une phrase d'attente (`hint`) tant qu'il n'y a rien à lire | `LibraryScene`, `GazetteScene`, `RadioScene`, `AcademyScene` |
| `DocumentPage/DocumentPage.tsx` | Un texte à lire : son genre, son titre, ses paragraphes, et les droits d'un vrai article | `LibraryScene`, `ExerciseDocument` |
| `ExerciseCard/ExerciseCard.tsx` | Une phrase avec un trou, une expression soulignée ou une simple question, et ses quatre choix, ou une réponse à écrire, puis la correction et le bouton pour continuer. Avec `isSpoken`, la phrase est dans une bulle et les choix sur des ardoises. Avec `showsPlace`, elle dit de quel lieu vient la question | `ExercisePage` |
| `ChoiceList/ChoiceList.tsx` | Les quatre choix d’une question | `ExerciseCard` |
| `OpenAnswer/OpenAnswer.tsx` | Une réponse à écrire, de 500 caractères au plus | `ExerciseCard` |
| `EssayEditor/EssayEditor.tsx` | La feuille d'examen : un essai, son compteur de mots, son brouillon gardé, et la copie blanche | `ExerciseCard` |
| `EssayReview/EssayReview.tsx` | L'essai rendu à côté de l'essai modèle, et la grille à cocher pour le valider | `SeriesResult` |
| `DayTracker/DayTracker.tsx` | Sur la carte : le soleil, les lieux de la tournée, et le bouton pour laisser tomber la nuit | `VillagePage` |
| `ClosingDialog/ClosingDialog.tsx` | Avant la nuit : Lucette annonce qu'elle ferme, et propose de passer à la mercerie | `DayTracker` |
| `NightNotice/NightNotice.tsx` | Dans un lieu : quels lieux manquent avant la nuit, ou comment la faire tomber | `ExercisePage`, `SeriesResult` |
| `IdeaList/IdeaList.tsx` | La grille du correcteur : les idées attendues, trouvées ou non | `ExerciseCard`, `CorrectionCard` |
| `ClaimButton/ClaimButton.tsx` | « Si, je l’ai dit avec d’autres mots » | `ExerciseCard`, `CorrectionCard` |
| `Explanation/Explanation.tsx` | L'explication d'une phrase, en vert si c'est juste et en orange sinon, avec un lien : « Voir le mot » dans un dictionnaire, « Lire la règle » à l'Académie, ou « En savoir plus sur ce thème » | `ExerciseCard`, `CorrectionCard` |
| `SeriesResult/SeriesResult.tsx` | La fin d'une série : score, mot de l'habitant, sous gagnés, tickets qui restent, une fiche par correction et le bouton « Nouveaux exercices », ou celui de la nuit si le lieu vient de fermer. Avec `isExam`, le relevé de notes remplace le score | `ExercisePage` |
| `CoinPile/CoinPile.tsx` | Le tas de pièces gagnées. Elles tombent une par une, et des étincelles brillent pour un sans-faute | `SeriesResult` |
| `Tabs/Tabs.tsx` | Des onglets, quels que soient leurs noms, avec une image si on en donne une | `ShopPage`, `WorkshopPage`, `SewingPanel`, `StoragePanel` |
| `WorkshopRoom/WorkshopRoom.tsx` | Affiche le papier peint et les meubles posés, et la nuit, la lune à la fenêtre. L'étagère, le bocal et la machine à coudre ouvrent un onglet | `WorkshopPage` |
| `ShelfStock/ShelfStock.tsx` | Dessine les tissus en stock sur l'étagère, avec leur couleur et leur matière | `WorkshopRoom` |
| `StoragePanel/StoragePanel.tsx` | L'onglet « Réserve » : ce qu'on a en stock, et de quoi le vendre ou le jeter | `WorkshopPage` |
| `DecorAisle/DecorAisle.tsx` | Le rayon « Déco » de la mercerie : papiers peints et décorations | `ShopPage` |
| `FurnitureList/FurnitureList.tsx` | La liste des objets, avec « Poser », « Ranger » ou le prix | `WorkshopPage`, `DecorAisle` |
| `WallpaperList/WallpaperList.tsx` | Les papiers peints en vente, avec leur prix, « Poser » ou « Au mur » | `DecorAisle` |
| `WallpaperPicker/WallpaperPicker.tsx` | Les boutons de papier peint : les gratuits et ceux qu'on a achetés | `WorkshopPage` |
| `SewingPanel/SewingPanel.tsx` | L'onglet « Couture » : relie le modèle, le tissu, les couleurs, l'achat de ce qui manque et le bouton « Commencer » | `WorkshopPage` |
| `SewingScene/SewingScene.tsx` | L'établi, avec le vêtement dessiné en grand, et son effet de qualité s'il est fini. Avec `onBack`, un petit bouton « ← Atelier » | `WorkshopPage`, `SewingGamePage` |
| `PatternPicker/PatternPicker.tsx` | La grille des douze modèles. Ceux qu'on ne peut pas commencer sont grisés, et la raison s'affiche au survol | `SewingPanel` |
| `GarmentIcon/GarmentIcon.tsx` | Dessine un vêtement avec son tissu, ses couleurs et ses défauts | `SewingScene`, `PatternPicker`, `GarmentsPanel` |
| `QualityEffect/QualityEffect.tsx` | Les étoiles, les mouches ou les fumées autour d'un vêtement fini, selon sa qualité | `SewingScene` |
| `GarmentsPanel/GarmentsPanel.tsx` | L'onglet « Vêtements » : la penderie, et le vêtement choisi. Continuer, abandonner ou vendre, les clientes et la dernière vente | `WorkshopPage` |
| `GarmentRack/GarmentRack.tsx` | La penderie : chaque vêtement fini dans son rangement, et un tapis de coupe par vêtement qu'on peut garder en cours | `WorkshopPage` |
| `ProgressWall/ProgressWall.tsx` | Le mur du carnet : une pièce de tissu par thème de la catégorie choisie | `ProgressSection` |
| `ProgressPanel/ProgressPanel.tsx` | L'onglet « Mes progrès » : le total, la prochaine étape et les huit catégories | `ProgressSection` |
| `ProgressPanel/ProgressBar.tsx` | La barre unie puis rayée : su, puis à reprendre | `ProgressPanel` |
| `GarmentPreview/GarmentPreview.tsx` | Un vêtement sur son cintre, dessiné selon son avancée et sa qualité | `GarmentRack`, `GarmentsPanel` |
| `ConfirmButton/ConfirmButton.tsx` | Un bouton qui demande confirmation avant un geste définitif | `GarmentsPanel`, `EssayEditor` |
| `ClientQueue/ClientQueue.tsx` | Les clientes qui attendent, six dessinées au plus, et les sous à gagner en français avant la prochaine | `GarmentsPanel` |
| `SaleOffer/SaleOffer.tsx` | Le prix d'un vêtement fini, le gain ou la perte, le bouton « Vendre » et sa confirmation | `GarmentsPanel` |
| `StepGame/StepGame.tsx` | L'écran d'une étape : difficulté, règles, essai ou vraie partie, note et grosse erreur s'il y en a une, puis étape suivante | `SewingGamePage` |
| `DifficultyMeter/DifficultyMeter.tsx` | La difficulté de la partie, de 1 à 10, et ce que l'outil enlève | `StepGame` |
| `MiniGameCanvas/MiniGameCanvas.tsx` | Fait tourner un mini-jeu, quel qu'il soit : compte à rebours, images, souris, doigt, clavier, avancement et temps. Si le jeu a une musique, il la lance et suit son horloge | `StepGame` |
| `ShopRoom/ShopRoom.tsx` | Affiche la boutique et les outils encore à vendre, cliquables le jour | `ShopPage` |
| `ItemList/ItemList.tsx` | Affiche tous les outils avec leur prix, ou « À toi » | `ShopPage` |
| `ItemDetails/ItemDetails.tsx` | Affiche l'outil choisi, son effet, et le bouton « Acheter » ou les sous qui manquent | `ShopPage` |
| `MaterialAisle/MaterialAisle.tsx` | Le rayon « Fils et tissus » : retient la matière, la couleur et la quantité, et dit ce qui empêche d'acheter | `ShopPage` |
| `MaterialIcon/MaterialIcon.tsx` | Affiche le dessin de la matière dans la couleur choisie | `MaterialAisle`, `StoragePanel` |
| `ColorPicker/ColorPicker.tsx` | Affiche les couleurs, avec la quantité en stock. Avec `needed`, grise celles qu'on n'a pas en quantité suffisante | `MaterialAisle`, `SewingPanel` |
| `QuantityPicker/QuantityPicker.tsx` | Les boutons − et +, entre 1 et un maximum, et « +10 » quand ce maximum dépasse 10 | `MaterialAisle`, `StoragePanel` |
| `Coins/Coins.tsx` | Affiche la pièce et le montant, avec « sou » ou « sous » | `Topbar`, `DialogBox`, `CoinPile`, `SeriesResult`, `ItemDetails`, `MaterialAisle` |

### pages

| Fichier | Rôle | Adresse |
| --- | --- | --- |
| `VillagePage/VillagePage.tsx` | Le village : retient le lieu choisi et relie la carte, la marche, les quêtes et la boîte de dialogue | `/` |
| `WelcomePage/WelcomePage.tsx` | L’arrivée au village : Lucette parle, demande le prénom, puis l’apparence | Toutes les pages, tant que le compte n’a pas de personnage |
| `ExercisePage/ExercisePage.tsx` | Un lieu d'exercices, décrit par son `ExerciseGame` : relie la scène, la phrase en cours et le résultat. On arrive toujours à l'accueil, avec l'histoire, les tickets du jour et les règles. Pendant la série, les règles sont dans la bulle | `/pont`, `/marche`, `/cafe`, `/bibliotheque`, `/gazette`, `/moulin`, `/estrade`, `/radio`, `/champ`, `/academie` |
| `LessonsPage/LessonsPage.tsx` | Le rayon des leçons : la liste des fiches, et celle qu’on lit | `/bibliotheque/lecons` |
| `ShopPage/ShopPage.tsx` | La mercerie : retient le rayon ouvert et l'outil choisi, et relie la boutique, la liste, le détail et l'achat. La nuit, seulement les fils et les tissus | `/mercerie` |
| `WorkshopPage/WorkshopPage.tsx` | L'atelier : retient l'onglet ouvert et le vêtement en préparation, et relie la pièce, la liste, le papier peint, la couture et la réserve. `?coin=couture` ouvre directement l'onglet « Couture » | `/atelier` |
| `SewingGamePage.tsx` | Un vêtement : son mini-jeu, ou sa qualité et son prix de vente s'il est fini | `/atelier/creations/:id` |
| `HomePage/HomePage.tsx` | L'accueil : le logo, se connecter, s'inscrire, et le jeu en trois mots | `/` sans compte |
| `LoginPage.tsx` | Formulaire de connexion | `/login` |
| `ForgotPasswordPage.tsx` | Demande l'email, puis dit que le lien est parti | `/mot-de-passe-oublie` |
| `ResetPasswordPage.tsx` | Le nouveau mot de passe, écrit deux fois | `/nouveau-mot-de-passe/:token`, depuis le mail |
| `RegisterPage.tsx` | Formulaire d'inscription, puis l'invitation à ouvrir le mail | `/register` |
| `ConfirmEmailPage.tsx` | Confirme le compte toute seule, puis mène à la connexion | `/confirmer-mon-compte`, depuis le mail |

Les pages `/`, `/pont`, `/marche`, `/cafe`, `/bibliotheque`, `/gazette`, `/moulin`, `/estrade`, `/radio`, `/champ`, `/academie`, `/mercerie`, `/atelier` et `/atelier/creations/:id` sont réservées aux joueuses connectées.

### types

| Fichier | Décrit |
| --- | --- |
| `User.ts` | La réponse de `/api/me` |
| `Hero.ts` | Le personnage et son apparence, et son genre |
| `Quest.ts` | Une quête renvoyée par l'API |
| `Series.ts` | `Series`, une série ; `SeriesExercise`, une phrase, son lieu et sa correction ; `SeriesDocument`, le texte à lire d'une phrase ; `SeriesProgress` et `StartedSeries`, les réponses de l'API, avec les séries encore payées |
| `Tutorial.ts` | `TutorialProgress` : pour chaque étape du tutoriel, faite ou non |
| `Item.ts` | Un outil renvoyé par l'API |
| `WorkshopItem.ts` | `Furnishing`, un outil ou une décoration ; `WallpaperItem`, un papier peint ; `WorkshopItem`, l'un ou l'autre |
| `Material.ts` | Une matière, la réponse complète de `/api/materials`, et celle d'un achat ou d'une vente |
| `Sewing.ts` | `Pattern`, un modèle ; `Garment`, ce qu'il faut pour dessiner un vêtement ; `Creation`, un vêtement commencé, avec son étape, sa qualité et son prix ; `CreationStore`, la réponse de `/api/me/creations` ; `SaleReceipt`, la réponse après une vente |

Ces types sont écrits à la main : si un DTO de réponse change côté PHP, comme `ItemResponse`, il faut penser à changer le type correspondant, ici `Item.ts`.

## Les tests

| Fichier | Vérifie |
| --- | --- |
| `HelloControllerTest` | L'API répond |
| `RegisterControllerTest` | Compte créé et inscrit à `fr-c1`, email déjà pris, données invalides |
| `PasswordControllerTest` | Lien reçu et mot de passe changé, lien déjà utilisé ou périmé, même réponse pour un email inconnu, un seul mail à la fois |
| `ConfirmationControllerTest` | Lien ouvert une ou deux fois, modifié, périmé, compte effacé, trois mails au plus, même réponse pour un email inconnu |
| `UserRegistrationTest` | Aucun compte n'est gardé quand le mail ne part pas |
| `PasswordResetterTest` | Une demande est effacée quand le mail ne part pas |
| `AuthenticationTest` | Connexion, mauvais mot de passe, `/api/me` avec et sans token |
| `HeroControllerTest` | Personnage créé, une seule fois, retrouvé dans `/api/me`, coiffure et prénom refusés, apparence changée sans toucher au genre |
| `SavedWordControllerTest` | Mot gardé avec sa phrase, une seule fois, « ou » et « où » séparés, carnet privé, mot appris, retiré, demande vérifiée |
| `QuestControllerTest` | Liste des quêtes et séries encore payées, token obligatoire, parcours inconnu |
| `TutorialControllerTest` | Rien de fait au départ, une étape cochée par une série finie, par du tissu et du fil, par un vêtement fini puis vendu ; le compte d'une autre ne compte pas |
| `SeriesControllerTest` | Six phrases nouvelles sans la solution, série reprise, une seule à la fois, solution après la réponse, première réponse gardée, choix inconnu, série d'une autre, gain et quête terminée, aucune phrase revue trop tôt, trois séries payées par jour, erreurs reprises au champ jusqu'à la bonne réponse, les 24 questions de l'examen dans l'ordre des épreuves, import sans doublon |
| `ExerciseFilesTest` | Chaque fichier a au moins 180 exercices ; chaque phrase a au plus un trou ou une expression entre étoiles, quatre choix différents ou une grille que la réponse modèle remplit, une explication, un thème, une source et un code unique ; chaque texte a des séries complètes |
| `BankPickerTest` | Sans base de données : le thème raté revient, pas deux fois le même connecteur, les jamais vues d'abord, les réussies récentes attendent, une série ne porte que sur un seul texte, une question ne vient jamais sans le sien, et l'examen préfère un texte où l'on rédige |
| `ThemeAnalyzerTest` | Sans base de données : quel thème est le plus raté, quand il n'y en a pas, et les vieilles erreurs qui ne comptent plus |
| `ProgressControllerTest` | Tout à découvrir au départ, thème su, à reprendre ou pas encore jugé, même nom dans deux lieux, réponses d'une autre ignorées |
| `SeriesPricerTest` | Sans base de données : le gain selon les bonnes réponses, les phrases déjà vues et la limite du jour |
| `ShopControllerTest` | Liste triée par prix, achat, deuxième achat refusé, achat de nuit refusé, pas assez de sous, token obligatoire |
| `WorkshopControllerTest` | Papier peint de départ, retenu, inconnu, à acheter d'abord ; décorations ; objet posé puis rangé ; objet pas encore acheté |
| `MaterialControllerTest` | Place de départ, stock qui augmente, rangement plein, étagère, panier et bocal, soie débloquée, mérinos moitié prix, couleur inconnue ; vente à moitié prix, matière jetée, plus que le stock, quantité négative, prix de nuit |
| `CreationControllerTest` | Les douze modèles, matières retirées du stock, deux couleurs, rien de retiré s'il manque du fil, bobine de plus pour la soie, boutons retirés du stock, manquants, oubliés ou ignorés, modèle bloqué, deux fois la même couleur, fil refusé comme tissu, vêtements d'un autre compte invisibles ; étape suivante, étape déjà faite, note trop haute, étape d'un autre compte ; un seul vêtement en cours, cinq avec l'étagère et le panier ; achat de ce qui manque, ou de rien si ça ne rentre pas |
| `CreationTest` | Sans base de données : ordre des étapes, qualité et ses plafonds, étape refusée deux fois |
| `CreationSaleControllerTest` | Vente payée et cliente partie, vêtement retiré de la liste, deuxième vente refusée, vêtement pas fini, pas de cliente, vêtement d'un autre compte |
| `GarmentPricerTest` | Sans base de données : un prix pour chaque palier de qualité, les 10 % du mannequin, pas de prix si le vêtement n'est pas fini |
| `App.test.tsx` | Accueil d'une visiteuse, inscription, lien de confirmation et mail renvoyé, mots de passe différents refusés, connexion, déconnexion, rechargement, arrivée au village et création du personnage |
| `VillagePage.test.tsx` | Quête du lieu choisi, lieu sans quête, API en panne, bouton « Entrer » actif à l'arrivée, retour devant le lieu quitté, entrée sur le pont, accueil d'une nouvelle joueuse, étape suivante du tutoriel, lieu fermé et porte de nuit, village qui marche sans le tutoriel |
| `ExercisePage.test.tsx` | L'histoire de chaque lieu, les clients du marché au bon étal, les tasses du café servies ou renversées, le texte de la bibliothèque visible pendant les questions, les articles de la gazette et sa une, les ailes du moulin qui tournent ou s'arrêtent, le public de l'estrade qui applaudit ou s'endort, l'émission écoutée sans voir le texte, puis lue à la fin ou si le son ne se lance pas, la vidéo, le retour de cinq secondes, la réponse rédigée et l'idée réclamée, les récoltes du champ, le lieu d'où vient une erreur et le message quand il n'y en a plus, l'examen sans correction puis ses notes, les vitraux colorés à la fin, le sens d'une expression demandé, série commencée, règles rangées dans la bulle, correction et résultat, nouvelle série seulement sur demande, explication des bonnes réponses, lieu fermé et travail de nuit, accueil à chaque retour, API en panne |
| `night.test.ts` | Chaque habitant a un portrait de jour et un de nuit, tous différents |
| `sentence.test.ts` | Une phrase à trou, une expression entre étoiles, une question simple, et leur correction |
| `RubricTest` | Sans base de données : assez d’idées ou non, lesquelles manquent, un indice est un début de mot |
| `VillageDayTest` | Sans base de données : la journée change à 4 h, et la nuit de la veille ne compte plus |
| `EssayEditor.test.tsx`, `EssayReview.test.tsx`, `essay.test.ts` | Mots comptés comme au DALF, brouillon retrouvé, copie blanche confirmée, essai validé à la main |
| `PagedText.test.tsx`, `RoomLayout.test.tsx` | Les pages comptées, la page retrouvée après avoir été cachée, les onglets pour lire ou répondre |
| `EssaySheet.test.tsx`, `Explanation.test.tsx`, `LessonsPage.test.tsx`, `SpeakAloud.test.tsx` | L’essai qui se remplit, les raisons des mauvaises réponses, une fiche ouverte, le micro accordé ou refusé |
| `personalize.test.ts` | Le prénom à sa place, l’accord au féminin et au masculin, une phrase coupée au milieu du prénom |
| `exam.test.ts` | Les notes sur 25, le total, le diplôme refusé sous 50 ou avec une épreuve sous 5 |
| `transcript.test.ts` | Le nom séparé de la réplique, un texte sans nom |
| `newspaper.test.ts` | Le titre, la signature et le texte d’un article |
| `Speech.test.tsx` | Le texte qui s'écrit peu à peu, tout affiché après un clic |
| `steps.test.ts` | La prochaine étape du tutoriel, et rien quand tout est fait |
| `exits.test.ts` | Les sorties selon l'adresse |
| `clock.test.ts` | Les aiguilles à une heure donnée |
| `CoinPile.test.tsx` | Une pièce par sou, vingt-deux au plus |
| `ShopPage.test.tsx` | Achat et solde transmis, achat bloqué s'il manque des sous, API en panne, raccourci vers l'atelier, décoration achetée, papier peint acheté puis posé, seulement des matières la nuit |
| `WorkshopPage.test.tsx` | Décoration achetée et posée, achat bloqué, outil rangé, papier peint retenu ou pas encore acheté, étagère et machine cliquables, vieille machine remplacée, sortie de la couture |
| `progress/themes.test.ts` | L'ordre des pièces, le compte par état, le prochain thème et la phrase affichée |
| `MaterialAisle.test.tsx` | Achat de deux bobines d'une couleur, rangement plein, outil qui manque pour la soie |
| `StoragePanel.test.tsx` | Seulement ce qu'on a, vente et solde transmis, confirmation avant de jeter |
| `shelf.test.ts` | Un coupon par tissu, tous les tissus visibles quand il y en a trop, une place différente pour chacun |
| `purchase.test.ts` | Le prix de ce qui manque, les sous qui manquent, la réserve pleine, l'outil qui débloque |
| `SewingPanel.test.tsx` | Vêtement commencé et affiché, deuxième couleur, bobine de plus pour la soie, boutons demandés pour un gilet, modèle bloqué par un outil, modèles et couleurs grisés, stock qui ne se recharge pas, établi plein, achat de ce qui manque et sous qui manquent, vêtement vendu et solde transmis |
| `SaleOffer.test.tsx` | Confirmation avant de vendre, vêtement gardé, vente à perte annoncée, bouton désactivé sans cliente |
| `CuttingGame.test.ts` | Note de 100 sur le trait, aide des ciseaux, départ obligatoire du rond jaune, temps écoulé, 0 si on coupe n'importe où, écart mesuré en distance, petit écart pardonné, grand écart bloqué sous 50 |
| `StitchingGame.test.ts` | Très bonne note en suivant la ligne, moins de 50 sans rien toucher, machine plus lente, flèche droite, durée de 8 à 30 secondes selon le vêtement et le tissu, sortie courte pardonnée, longue bloquée sous 50 |
| `seam.test.ts` | La ligne est retournée selon le tirage |
| `KnittingGame.test.ts` | 100 en passant dans les ronds, moins à côté, jeu au clavier et touche gardée appuyée, maille qui tombe, rattrapée ou perdue, 0 sans rien toucher, aide des aiguilles, motif selon le tirage |
| `ButtonsGame.test.ts` | 100 en piquant dans les trous, 0 à côté même avec la jauge, doigt gardé appuyé, attente du bouton suivant, temps écoulé, tirage, deux trous manqués pardonnés mais pas trois |
| `IroningGame.test.ts` | Zone verte, pli brûlé, roussi ou pas assez chaud, effet du fer, zone plus petite si le vêtement ou le tissu est plus difficile, 50 si on ne repasse rien, tirage |
| `EmbroideryGame.test.ts` | Motif refait, grille bloquée pendant qu'on mémorise, croix enlevée ou mal placée, clavier, effet du tambour, temps écoulé, motif symétrique |
| `WeavingGame.test.ts` | 100 en suivant le rythme dans chaque tissu, moins en retard, 0 avec la mauvaise pédale ou sans rien toucher, inutile de taper partout, note jouée ou fausse note, navette à l'heure, effet du rouet, un rythme par pédale et par tissu |
| `score.test.ts` (`sound/`) | Le la à 440 Hz, les notes tenues, et pour chaque air : des mesures complètes et des temps forts justes |
| `particles.test.ts` | Chaque particule reste petite et près de sa zone, les lucioles sortent la nuit |
| `SettingsBubble.test.tsx` | Volume retenu d'une visite à l'autre, réglage abîmé ignoré, son coupé d'un clic |
| `fullscreen.test.ts` | Plein écran au premier toucher, jamais forcé dans un onglet ni après en être sortie, choix retenu |
| `InstallButton.test.tsx` | Bouton de Chrome utilisé une seule fois, aide sur iPhone, rien une fois installé |
| `Notebook.test.tsx` | Définition cachée, mot suivant, mot su, retrait confirmé, progrès, sens choisi, réponse gardée secrète, définition à soi |
| `lookUp.test.ts`, `matchExpression.test.ts` | Expressions conjuguées, formes d'un mot, mot inconnu, et le même fichier que le script Python |
| `selection.test.ts`, `wordFilter.test.ts` | Phrase autour du mot, sélections ignorées, recherche sans accents, filtres combinés, surlignage |
| `OfflineNotice.test.tsx`, `UpdateNotice.test.tsx` | Message sans Internet, mise à jour seulement si on la demande |
| `AuthProvider.test.tsx` | Joueuse reconnectée quand Internet revient, jeton refusé oublié |
| `difficulty.test.ts` | Marge et vitesse selon le vêtement, le tissu et l'outil ; ordre des tissus et des vêtements, aide de l'outil, hasard plus petit que l'écart entre deux tissus |
| `score.test.ts` | Note bloquée à 49 après une grosse erreur, jamais sous 50 sinon, gestes ratés comptés |
| `DifficultyMeter.test.tsx` | Le niveau affiché, avec et sans l'outil |
| `quality.test.ts` | Le niveau de chaque côté de chaque seuil |
| `flaws.test.ts` | Rien si c'est propre, défaut plus gros si la note est très basse, étapes pas encore faites ignorées |
| `GarmentIcon.test.tsx` | Une trace par étape ratée, aucune sans défaut |
| `MiniGameCanvas.test.tsx` | Le jeu attend la fin du compte à rebours, puis la note est transmise, et un jeu de rythme suit l'horloge de la musique |
| `NewPassword.test.tsx` | Mots de passe différents puis identiques, mot de passe montré puis caché |
| `StepGame.test.tsx` | Note enregistrée puis étape suivante, essai non enregistré, nouvel envoi après une erreur |
| `SewingGamePage.test.tsx` | Vêtement fini et son prix, mini-jeu de l'étape en cours, vêtement inconnu |
| `findRoute.test.ts` | Les chemins : même rue, allée, pont, déjà arrivée |
| `useWalk.test.ts` | L'héroïne s'arrête à la porte, et finit son bout de rue si elle change d'avis |
| `Coins.test.tsx` | Singulier et pluriel |

## Les scripts

| Fichier | Rôle |
| --- | --- |
| `scripts/refill-stock.sh` | Pour tester la couture en local : **efface tous les vêtements**, puis remet du fil, des tissus et des boutons à chaque compte |
| `scripts/build-dictionary.py` | Refait le dictionnaire du jeu dans `frontend/public/dictionary`, à partir des données du Wiktionnaire. Le début du fichier dit où les télécharger |
| `scripts/dictionary-extra.json` | Les expressions du jeu qui manquent au Wiktionnaire |
| `scripts/dictionary-connectors.json` | Les 89 connecteurs du pont, avec leur sens |
