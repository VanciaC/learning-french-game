# Choix techniques

Un **design pattern** est une solution connue à un problème qui revient souvent. On en utilise un quand il règle un vrai problème, pas pour faire joli.

## Les patterns du projet

### Injection de dépendances

**Le problème.** Si une classe crée elle-même ce dont elle a besoin (`new UserRepository(...)`), elle doit savoir comment tout construire, et on ne peut plus rien remplacer.

**L'intérêt.** La classe demande ses outils, quelqu'un d'autre les fournit. En lisant son constructeur, on sait tout de suite de quoi elle dépend.

**Comment ça marche ici.** Symfony lit les types du constructeur et passe les bons objets. C'est l'autowiring.

```php
final readonly class QuestCompleter
{
    public function __construct(
        private QuestCompletionRepository $completions,
        private EntityManagerInterface $em,
    ) {
    }
```

### Couche service

**Le problème.** Avant, `RegisterController` vérifiait l'email, hachait le mot de passe, cherchait le parcours et enregistrait tout. Il mélangeait le HTTP et les règles du jeu.

**L'intérêt.** Le contrôleur devient très court. La règle est à un seul endroit, et on pourrait la réutiliser ailleurs, par exemple dans une commande.

**Comment ça marche ici.** Le contrôleur appelle le service, puis choisit le code HTTP. Le service ne connaît ni requête, ni réponse, ni code 409.

```php
try {
    $user = $registration->register($request->email, $request->password);
} catch (EmailAlreadyUsedException) {
    return $this->json(['error' => 'Cet email est déjà utilisé'], Response::HTTP_CONFLICT);
}
```

### Repository

**Le problème.** Des requêtes écrites un peu partout sont vite répétées, et difficiles à corriger.

**L'intérêt.** Les requêtes d'une entité sont rangées ensemble, sous un nom qui dit ce qu'on cherche.

**Comment ça marche ici.** `QuestController` demande `findByCourse($course)`, sans savoir comment les quêtes sont trouvées. La méthode charge aussi l'activité de chaque quête :

```php
return $this->createQueryBuilder('q')
    ->addSelect('a')
    ->innerJoin('q.activity', 'a')
```

Sans `addSelect('a')`, Doctrine irait chercher les activités après coup, avec des requêtes en plus. C'est le problème « N+1 », celui que `with()` règle dans Laravel.

### DTO, en entrée et en sortie

**Le problème.** Utiliser les entités directement dans l'API est risqué. En entrée, on pourrait envoyer un champ interdit. En sortie, un champ ajouté à l'entité pourrait fuiter.

**L'intérêt.** On choisit exactement ce qui entre et ce qui sort. L'entité peut changer sans casser le front.

**Comment ça marche ici.**

- **En entrée**, `RegisterRequest` porte les règles de validation. `#[MapRequestPayload]` le remplit avec le JSON reçu, et répond 422 si une règle n'est pas respectée.
- **En sortie**, `QuestResponse` réunit la quête et l'information `completed`. Cette information dépend de la joueuse : elle n'a donc pas sa place dans `Quest`.

```php
QuestResponse::fromQuest($quest, in_array($quest->getId(), $completedIds, true))
```

### Exceptions métier

**Le problème.** Comment un service peut-il dire « non » ? Renvoyer `null` ou `false` ne dit pas pourquoi.

**L'intérêt.** Le nom de l'exception donne la raison, et l'oubli se voit : une exception ignorée provoque une erreur.

**Comment ça marche ici.** Le service lance `QuestAlreadyCompletedException`, et le contrôleur la traduit en 409. La règle reste dans le service, le HTTP reste dans le contrôleur.

### Encapsulation

**Le problème.** Avec `setCoins()`, n'importe quel code pouvait mettre n'importe quel solde.

**L'intérêt.** L'objet protège ses propres règles. Il est impossible de les oublier ailleurs.

**Comment ça marche ici.** `setCoins()` a disparu. Il reste `earnCoins()`, qui ajoute un gain et refuse un nombre négatif. `Enrollment::addEarnings()` suit la même idée.

```php
public function earnCoins(int $amount): void
{
    if ($amount < 0) {
        throw new \InvalidArgumentException('Un gain ne peut pas être négatif.');
    }

    $this->coins += $amount;
}
```

### Enums

**Le problème.** Avec du texte libre, `'library'` et `'libary'` sont acceptés tous les deux.

**L'intérêt.** Seules les valeurs prévues existent, et l'éditeur les propose.

**Comment ça marche ici.** `Place` liste les lieux. `Difficulty` associe un nombre à chaque niveau, et ce nombre sert à calculer le gain.

### Custom hook

**Le problème.** `VillagePage` devrait charger les quêtes, en terminer une, gérer les erreurs, faire marcher l'héroïne et afficher la page. Tout serait mélangé dans un seul composant.

**L'intérêt.** Un hook sort la logique du composant et lui donne un nom. La page se lit alors comme un résumé. C'est le même esprit que la couche service côté PHP.

**Comment ça marche ici.** Un custom hook est une fonction dont le nom commence par `use`, et qui utilise d'autres hooks comme `useState`.

```tsx
const { quests, error, completing, complete } = useQuests(COURSE_CODE, updateCoins)
const { walk, walkTo } = useWalk(getPlace(START).door)
```

À savoir : un hook partage la **logique**, pas les **données**. Si deux composants appellent `useQuests`, chacun aura sa propre liste. Pour partager des données, il faut un contexte, comme `AuthContext`.

Pour aller plus loin : [Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks).

### Fonction pure

**Le problème.** Un calcul mélangé à l'affichage est difficile à vérifier : il faut simuler un écran pour le tester.

**L'intérêt.** Une fonction pure donne toujours le même résultat avec les mêmes données, et ne change rien autour d'elle. On la teste en une ligne.

**Comment ça marche ici.** `findRoute(départ, arrivée)` reçoit deux points et renvoie une liste de points. Elle ne connaît ni React ni l'écran.

```ts
expect(findRoute(getPlace('bridge').door, mill)).toEqual([mill])
```

## Les autres choix

### Le gain est calculé, sauf dans l'historique

Le gain d'une quête vaut `minutes × difficulté`. Il est calculé dans `Activity::getReward()`, donc il ne peut pas être en désaccord avec la durée ou la difficulté.

`QuestCompletion`, lui, **enregistre** le gain. C'est de l'histoire : si une activité rapporte plus demain, ce qui a été gagné hier ne doit pas changer.

### Transaction, verrou et contrainte unique

Le risque : deux clics presque en même temps. Les deux requêtes vérifient que la quête n'est pas terminée, les deux disent « non », et la joueuse est payée deux fois. Trois protections se complètent :

1. **La transaction** (`wrapInTransaction`) : tout est enregistré, ou rien. Impossible d'avoir les sous sans la quête terminée.
2. **Le verrou** (`PESSIMISTIC_WRITE`) : la deuxième requête attend que la première ait fini. Il est posé **avant** la vérification, sinon il ne servirait à rien.
3. **La contrainte unique** en base : même si le code avait un bug, MySQL refuserait une deuxième ligne pour la même joueuse et la même quête.

Côté React, le bouton est désactivé pendant l'envoi. C'est du confort, pas une protection.

### `Enrollment` plutôt qu'un simple ManyToMany

Un ManyToMany relie une joueuse et un parcours, sans rien de plus. Or l'inscription a ses propres données : `totalEarned`. Elle mérite donc son entité. C'est comme une table pivot Laravel qui aurait son propre modèle.

### On ne modifie jamais une ancienne migration

Une migration déjà exécutée ne sera pas rejouée. La modifier créerait des bases différentes selon les machines. Pour corriger, on en ajoute une nouvelle.

### `onCoinsChange` passé en paramètre

`useQuests` doit prévenir le menu que le solde a changé. Il pourrait appeler `useAuth()`, mais il dépendrait alors de l'authentification. Avec un paramètre, il dit seulement « voici le nouveau solde », et `VillagePage` décide quoi en faire : elle lui donne `updateCoins`.

### Un itinéraire simple, sans Dijkstra

Dijkstra est un algorithme qui trouve le chemin le plus court dans un réseau compliqué. Ici, le village a deux rues, une allée de chaque côté de la rivière et un seul pont. Il n'y a donc qu'un chemin possible à chaque fois, et quelques conditions suffisent. Si le village grandit, seul `findRoute` changera.

### L'API envoie un code de lieu, pas une position

L'API répond `"place": "gazette"`. C'est React qui sait où se trouve la gazette sur la carte. On peut donc redessiner la carte sans toucher au back.

### Ce qui peut se calculer n'est pas stocké

`VillagePage` ne retient que l'identifiant du lieu choisi. Le lieu et sa quête sont retrouvés à chaque affichage :

```tsx
const place = getPlace(selectedId)
const quest = quests.find((candidate) => candidate.place === selectedId)
```

Si la quête était copiée dans un autre `useState`, il faudrait penser à mettre à jour les deux quand elle est terminée. Avec une seule source, elles ne peuvent pas se contredire. C'est la même idée que le gain calculé côté PHP.

Pour aller plus loin : [Avoid redundant state](https://react.dev/learn/choosing-the-state-structure#avoid-redundant-state).

### Des positions en pourcentages

Dans `places.ts`, les positions sont en pixels de l'image d'origine (720 × 405). `VillageMap` les transforme en pourcentages. Les zones cliquables restent donc au bon endroit, quelle que soit la taille de l'écran.

### L'animation est confiée au CSS

React donne la position d'arrivée et la durée, et une transition CSS fait le mouvement. Sinon, il faudrait redessiner le composant des dizaines de fois par seconde.

Certaines personnes demandent à leur ordinateur de limiter les animations. Le CSS respecte ce réglage avec `prefers-reduced-motion` : l'héroïne passe d'un point à l'autre sans glisser.

### Les fichiers d'un composant sont rangés ensemble

C'est la **colocation** : le composant, son CSS et son test changent ensemble, donc ils sont dans le même dossier. On voit tout de suite s'il manque un test.

On n'utilise pas d'`index.ts` dans ces dossiers. L'import serait un peu plus court, mais l'éditeur serait vite rempli d'onglets portant tous le même nom.

Pour aller plus loin : [File Structure](https://legacy.reactjs.org/docs/faq-structure.html).

### Pas d'interface quand il n'y a qu'une version

Une interface sert quand plusieurs classes font la même chose de façons différentes. `QuestCompleter` n'a qu'une version : une interface ajouterait un fichier sans rien apporter. On la créera le jour où une deuxième version existera.

On utilise déjà des interfaces là où elles servent, celles de Symfony et de Doctrine : `EntityManagerInterface`, `UserPasswordHasherInterface`.

### Le style est vérifié par un outil

ESLint vérifie le code React, et PHP-CS-Fixer vérifie le code PHP avec les règles officielles de Symfony (`backend/.php-cs-fixer.dist.php`). C'est l'équivalent de Pint dans Laravel.

L'intérêt : le style est le même partout, sans y penser, et une PR ne montre que les vrais changements. La CI refuse une PR dont le style n'est pas bon. `composer lint` vérifie, `composer lint:fix` corrige.

PHP-CS-Fixer ne regarde que la forme. Il ne cherche pas les bugs : c'est le rôle des tests.

## SOLID, avec des exemples du projet

| Principe | En une phrase | Dans ce projet |
| --- | --- | --- |
| **S** : responsabilité unique | Une classe a une seule raison de changer | `RegisterController` s'occupe du HTTP, `UserRegistration` de la règle |
| **O** : ouvert / fermé | On ajoute du nouveau sans modifier l'ancien | En partie : un nouveau parcours s'ajoute avec des données, sans toucher au code de l'API |
| **L** : substitution de Liskov | Une classe peut remplacer son type parent sans surprise | Peu illustré : `User` respecte le contrat `UserInterface` de Symfony, mais on n'a pas encore de famille de classes à nous |
| **I** : interfaces séparées | Mieux vaut plusieurs petites interfaces qu'une grosse | Pas encore dans notre code. Symfony le fait : `UserInterface` et `PasswordAuthenticatedUserInterface` sont séparées |
| **D** : inversion des dépendances | On dépend d'un contrat, pas d'un détail | Les services demandent `EntityManagerInterface` et `UserPasswordHasherInterface` |

Deux patterns sont **prévus, mais pas encore codés**. Ils illustreront mieux O, L et I :

- **Strategy** pour les exercices : chaque type d'exercice aura sa façon de corriger, derrière une même interface ;
- **Adapter** pour la correction par IA : le reste du code ne connaîtra pas le service d'IA utilisé.

## Limites connues

- **Le bouton croit la joueuse sur parole.** « Terminer la quête » verse les sous sans vérifier le travail. Les mini-jeux et la correction régleront ça.
- **Le parcours `fr-c1` n'existe que dans les fixtures.** Sans lui, l'inscription échoue. Il faudra le créer dans une migration avant le déploiement, car charger les fixtures vide la base.
- **Refaire une quête ne rapporte rien.** La contrainte unique l'interdit pour l'instant, même si les activités ont un objectif (`goal`) de plusieurs répétitions.
- **Le code du parcours est écrit en dur** dans `VillagePage.tsx` (`COURSE_CODE`). Il faudra le rendre variable quand il y aura plusieurs parcours.
- **Les noms et les textes des lieux sont écrits côté React**, en français. Il faudra les revoir pour un parcours dans une autre langue.
- **Un lieu n'affiche qu'une quête à la fois.** S'il en a plusieurs, seule la première est visible, même si elle est terminée.
- **Le token n'est pas renouvelé.** Il expire au bout d'une heure, et la joueuse doit alors se reconnecter.
