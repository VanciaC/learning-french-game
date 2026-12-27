# Choix techniques

Un **design pattern** est une solution connue à un problème qui revient souvent. On en utilise un quand il règle un vrai problème, pas pour faire joli.

## Les patterns du projet

### Injection de dépendances

**Le problème.** Si une classe crée elle-même ce dont elle a besoin (`new UserRepository(...)`), elle doit savoir comment tout construire, et on ne peut plus rien remplacer.

**L'intérêt.** La classe demande ses outils, quelqu'un d'autre les fournit. En lisant son constructeur, on sait tout de suite de quoi elle dépend.

**Comment ça marche ici.** Symfony lit les types du constructeur et passe les bons objets. C'est l'autowiring.

```php
final readonly class RewardPayer
{
    public function __construct(private EnrollmentRepository $enrollments)
    {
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

### Value object : des valeurs qui vont ensemble

**Le problème.** `CreationStarter::start()` recevait sept paramètres : la joueuse, le modèle, le tissu et quatre couleurs. C'est long, et on peut inverser deux couleurs sans que PHP le remarque. L'achat de ce qui manque aurait dû recevoir la même liste.

**L'intérêt.** On donne un nom à l'ensemble : `GarmentPlan`, le vêtement prévu. Il se vérifie lui-même à la création. Un `GarmentPlan` qui existe est donc forcément correct, et personne n'a besoin de le revérifier.

**Comment ça marche ici.** La classe est `readonly` : ses valeurs ne changent plus après le constructeur.

```php
if ($pattern->hasButtons() && null === $buttonColor) {
    throw new MissingButtonColorException();
}

$this->buttonColor = $pattern->hasButtons() ? $buttonColor : null;
```

`MaterialNeed` est le deuxième : une matière, une couleur, une quantité. C'est une ligne de la liste de courses.

`AnswerHistory` est le troisième : la dernière réponse à chaque exercice, de la plus ancienne à la plus récente. On lui demande `hasSeen()`, `getMissedIds()` ou `getSucceededIds()`. Les deux façons de tirer s'en servent, donc la règle « seule la dernière réponse compte » n'est écrite qu'une fois. Son constructeur est privé : on passe par `fromAnswers()`, qui range toujours les réponses dans le bon ordre.

**La différence avec les autres objets.** Une entité a un `id` et est enregistrée en base. Un DTO transporte des données à l'entrée ou à la sortie de l'API. Un value object sert aux règles du jeu : il n'a ni `id`, ni table.

Pour aller plus loin : [Value Object, par Martin Fowler](https://martinfowler.com/bliki/ValueObject.html).

### Exceptions métier

**Le problème.** Comment un service peut-il dire « non » ? Renvoyer `null` ou `false` ne dit pas pourquoi.

**L'intérêt.** Le nom de l'exception donne la raison, et l'oubli se voit : une exception ignorée provoque une erreur.

**Comment ça marche ici.** Le service lance `SeriesInProgressException`, et le contrôleur la traduit en 409. La règle reste dans le service, le HTTP reste dans le contrôleur.

**Une exception par refus.** L'achat d'une matière peut échouer pour trois raisons : `MaterialLockedException`, `StorageFullException` et `NotEnoughCoinsException`. Les trois donnent un 409, mais chacune a son message. Avec une seule exception, le contrôleur devrait lire un texte pour deviner la raison.

### Encapsulation

**Le problème.** Avec `setCoins()`, n'importe quel code pouvait mettre n'importe quel solde.

**L'intérêt.** L'objet protège ses propres règles. Il est impossible de les oublier ailleurs.

**Comment ça marche ici.** `setCoins()` a disparu. `earnCoins()` ajoute un gain et refuse un nombre négatif. `spendCoins()`, qui retire une dépense, est expliqué juste après. `Enrollment::addEarnings()` suit la même idée.

```php
public function earnCoins(int $amount): void
{
    if ($amount < 0) {
        throw new \InvalidArgumentException('Un gain ne peut pas être négatif.');
    }

    $this->coins += $amount;
}
```

### Tell, don't ask : demander à l'objet d'agir

**Le problème.** On pourrait écrire la règle dans le service : lire le solde, le comparer au prix, puis le modifier.

```php
// À éviter
if ($user->getCoins() < $price) {
    throw new NotEnoughCoinsException();
}
$user->setCoins($user->getCoins() - $price);
```

Chaque endroit qui dépense des sous devrait recopier ce test. Un seul oubli, et le solde devient négatif.

**L'intérêt.** « Tell, don't ask » veut dire « dis à l'objet quoi faire, ne lui demande pas ses données pour décider à sa place ». La règle est écrite une seule fois, à côté de la donnée qu'elle protège.

**Comment ça marche ici.** Le service dit `$user->spendCoins($price)`. C'est `User` qui accepte ou refuse :

```php
public function spendCoins(int $amount): void
{
    if ($amount < 0) {
        throw new \InvalidArgumentException('Une dépense ne peut pas être négative.');
    }

    if ($amount > $this->coins) {
        throw new NotEnoughCoinsException();
    }

    $this->coins -= $amount;
}
```

Les deux refus sont différents. Un montant négatif est une erreur de programmation, donc elle n'est pas rattrapée. Un solde trop petit est une situation normale du jeu, donc le contrôleur la traduit en 409.

C'est la suite logique de l'encapsulation : l'encapsulation cache la donnée, « tell, don't ask » met la décision au même endroit.

Le stock suit la même règle : `UserMaterial::take(2)` retire deux unités, ou lance `NotEnoughMaterialException`. `CreationStarter` n'a pas besoin de comparer lui-même.

Pour aller plus loin : [TellDontAsk](https://martinfowler.com/bliki/TellDontAsk.html), de Martin Fowler. Il explique aussi que ce n'est pas une règle absolue : lire une valeur pour l'afficher est normal.

### Enums

**Le problème.** Avec du texte libre, `'library'` et `'libary'` sont acceptés tous les deux.

**L'intérêt.** Seules les valeurs prévues existent, et l'éditeur les propose.

**Comment ça marche ici.** `Place` liste les lieux. `Difficulty` associe un nombre à chaque niveau, et ce nombre sert à calculer le gain.

`Color` liste les couleurs. Dans `BuyMaterialRequest`, la propriété est de type `Color` : si on envoie `fluo`, Symfony répond 422 tout seul, sans une ligne de vérification de notre part.

**Un enum peut aussi porter une règle.** `MaterialType` sait combien de place il faut pour chaque type :

```php
private function getMaxPerGarment(): int
{
    return match ($this) {
        self::Fabric => 2,
        self::Thread => 4,
        self::Button => 5,
    };
}
```

Sans ça, on aurait des `if ($type === 'fabric')` dans plusieurs classes. Ici, tout ce qui dépend du type est au même endroit. Et si on ajoute un type en oubliant une ligne du `match`, PHP lance une erreur au lieu de continuer avec une mauvaise valeur. Les boutons l'ont montré : deux lignes dans cet enum, une donnée dans la table `material`, et l'achat, le stock et la place marchaient déjà. `MaterialPurchaser` n'a pas changé d'une ligne : c'est le « O » de SOLID.

Avec Laravel, c'est le même enum PHP, branché avec `$casts` dans le modèle.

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

### État remonté dans le parent

**Le problème.** À la mercerie, on peut choisir un outil dans la boutique (`ShopRoom`) ou dans la liste (`ItemList`). Si chacun retenait son propre choix, ils pourraient montrer deux outils différents.

**L'intérêt.** Le choix est gardé à un seul endroit : le parent commun. Tous les composants affichent donc la même chose.

**Comment ça marche ici.** `ShopPage` garde `selectedCode`. Elle le donne aux deux composants, avec `onSelect` pour le changer :

```tsx
const [selectedCode, setSelectedCode] = useState<ItemCode>('scissors')
const selected = items.find((item) => item.code === selectedCode)
```

Les données descendent par les props, les clics remontent par les fonctions. `VillagePage` fait pareil avec la carte et la boîte de dialogue. On ne remonte l'état que jusqu'au premier parent commun : pas besoin de contexte ici.

Dans l'atelier, `WorkshopPage` garde le vêtement en préparation, car deux composants s'en servent : `SewingScene` le dessine en grand, `SewingPanel` le modifie. Il reste aussi en mémoire quand on change d'onglet.

Le stock y est remonté pour la même raison. `StoragePanel` permet de le vendre, et l'étagère dessinée dans la pièce le montre. Si chacun chargeait le sien, un tissu vendu resterait sur l'étagère. `WorkshopPage` appelle donc `useMaterials` une seule fois, et le donne aux deux. Coudre utilise aussi des matières : elle relit le stock avec `reload()` quand on quitte l'onglet « Couture ».

Pour aller plus loin : [Sharing State Between Components](https://react.dev/learn/sharing-state-between-components).

### Composition : une mise en page à remplir

**Le problème.** La mercerie et l'atelier ont le même cadre : une pièce à gauche, un panneau à droite, une aide. Copier ce cadre dans les deux pages obligerait à tout corriger deux fois.

**L'intérêt.** Le cadre est écrit une fois, et chaque page le remplit avec ce qu'elle veut. Le cadre n'a pas besoin de savoir ce qu'il contient.

**Comment ça marche ici.** `RoomLayout` reçoit des morceaux d'écran en paramètres :

```tsx
<RoomLayout title="Mon atelier" room={<WorkshopRoom … />}>
  <Tabs … />
  <FurnitureList … />
</RoomLayout>
```

`room` est la pièce. Tout ce qui est entre les balises arrive dans `children`. C'est comme `@yield` et `@section` dans Blade, ou un composant Blade avec ses « slots ».

`help` est facultatif : les lieux d'exercices y mettent le bouton « Comment jouer ». `isNight` baisse la lumière quand le lieu est fermé.

`Tabs` suit la même idée avec un **type générique**, `Tabs<Id extends string>`. Il accepte n'importe quels onglets, mais TypeScript vérifie que l'onglet choisi fait partie de la liste.

Pour aller plus loin : [Passing JSX as children](https://react.dev/learn/passing-props-to-a-component#passing-jsx-as-children).

### Strategy et fabrique : un mini-jeu par étape

**Le problème.** Il y a sept mini-jeux. Ils ont tous une image, un temps et une note, mais des règles différentes. Avec un seul composant, on aurait un `if (étape === 'cutting')` à chaque endroit : dans le dessin, la souris, la note… et chaque nouveau jeu risquerait de casser les autres.

**L'intérêt.** Le pattern **Strategy** met chaque façon de faire dans sa propre classe, derrière un même contrat. Le code qui les utilise ne sait pas laquelle il a reçue. C'est comme une prise électrique : elle ne sait pas quel appareil est branché.

**Comment ça marche ici.** Le contrat est l'interface `MiniGame` :

```ts
export interface MiniGame {
  readonly progress: number
  readonly secondsLeft: number
  readonly score: number | null
  readonly hasBigMistake: boolean

  update(seconds: number): void
  draw(ctx: CanvasRenderingContext2D): void
  // … press, moveTo, release, keyDown, keyUp
}
```

`CuttingGame` remplit ce contrat avec `implements MiniGame`. `MiniGameCanvas` appelle `update` et `draw` sans savoir qu'il s'agit de couper du tissu.

**Et la fabrique ?** Une fabrique est une fonction qui crée le bon objet à notre place. `GAMES` en associe une à chaque étape :

```ts
cutting: {
  goal: 'Découpe ton tissu en suivant le trait de craie. …',
  toolCode: 'scissors',
  create: (options) => new CuttingGame(options),
},
```

`StepGame` appelle `info.create(...)` à chaque nouvelle partie, sans connaître la classe.

**Pour ajouter un jeu** : écrire une classe qui respecte `MiniGame`, puis ajouter une entrée dans `GAMES`. `MiniGameCanvas` et `StepGame` ne changent pas. C'est le « O » de SOLID.

`GAMES` est de type `Record<SewingStep, GameInfo>` : il faut un jeu pour chaque étape. Tant qu'il en manquait, c'était un `Partial<Record<…>>`, et l'écran devait prévoir un message « arrive bientôt ». Les sept jeux existent, donc le `Partial` et le message ont disparu. Si on ajoute une étape sans écrire son jeu, TypeScript refuse de compiler.

### Strategy, en version légère : un objet par lieu

**Le problème.** Le pont, le marché, le café, la bibliothèque, la gazette, le moulin, l'estrade, la radio, le champ et l'académie se jouent pareil : des questions, une correction, des sous. Mais le titre, l'habitant, l'histoire, les règles et le décor changent. Avec une page par lieu, on copierait tout le reste. Avec une seule page pleine de `if (lieu === 'market')`, chaque nouveau lieu risquerait de casser les autres.

**L'intérêt.** On sépare ce qui change de ce qui ne change pas. La page commune ne connaît aucun lieu : on lui donne un objet, et elle l'affiche. C'est l'idée du pattern **Strategy**, comme pour les mini-jeux, mais sans classe : un objet suffit, car il n'y a presque que des textes.

**Comment ça marche ici.** Le contrat est le type `ExerciseGame` :

```ts
export type ExerciseGame = {
  placeId: PlaceId
  title: string
  host: Host
  story: string
  rules: string[]
  comments: { perfect: string; good: string; hard: string }
  isSpoken: boolean
  Scene: ComponentType<SceneProps>
}
```

`BRIDGE`, `MARKET`, `CAFE`, `LIBRARY`, `GAZETTE`, `MILL`, `STAGE`, `RADIO`, `FIELD` et `ACADEMY` remplissent ce contrat. `exercises/games.ts` en fait une liste :

```ts
export const GAMES: ExerciseGame[] = [BRIDGE, MARKET, CAFE, LIBRARY, GAZETTE, MILL, STAGE, RADIO, FIELD, ACADEMY]
```

`App.tsx` parcourt cette liste et crée une route par lieu. L'adresse vient du `path` de `places.ts`, qui sert déjà au bouton « Entrer » : elle n'est donc écrite qu'une fois.

```tsx
{GAMES.map((game) => (
  <Route
    key={game.placeId}
    path={getPlace(game.placeId).path}
    element={<ExercisePage key={game.placeId} game={game} />}
  />
))}
```

**Pourquoi une liste ?** Avec une route écrite à la main par lieu, il fallait modifier `App.tsx` à chaque fois, et on pouvait l'oublier. Un test parcourt aussi `GAMES` : l'histoire d'un nouveau lieu est vérifiée sans écrire de test.

`Scene` est la partie la plus proche d'un vrai Strategy : c'est un composant, rangé dans l'objet comme une valeur. `ExercisePage` affiche `<Scene … />` sans savoir si c'est un pont, un marché ou un café. Tous reçoivent les mêmes props, `SceneProps`. La bibliothèque a demandé une prop de plus, `document`, le texte à lire. La gazette et la radio s'en servent aussi. Elle vaut `null` ailleurs, et les autres décors l'ignorent.

**Et la `key` ?** Il y en a deux. Celle de `Route` est demandée par React pour toute liste. Celle d'`ExercisePage` sert à autre chose : React garde l'état d'un composant quand il reste à la même place. Elle lui dit que le pont et le marché sont deux pages différentes : en passant de l'une à l'autre, on repart de zéro.

**Pour ajouter un lieu** : un fichier JSON pour les phrases, une quête dans une migration et dans les fixtures, un décor, un objet `ExerciseGame`, une ligne dans `GAMES` et un `path` dans `places.ts`. `App`, `ExercisePage`, `useSeries` et l'API ne changent pas. C'est le « O » de SOLID, le principe **ouvert/fermé** : on ajoute du code, sans modifier celui qui marche déjà.

### Strategy, côté serveur : une classe par façon de tirer

**Le problème.** Jusqu'ici, tous les lieux tiraient leurs exercices de la même façon : on puise dans la réserve du lieu. Le champ des révisions fait autre chose : il reprend les erreurs de **tous** les lieux. Avec des `if ($place === Place::Field)` dans la même classe, les deux règles se mélangeraient, et chaque nouvelle façon de tirer rendrait la classe plus longue et plus fragile.

**L'intérêt.** Chaque façon de tirer a sa classe. On la lit, on la teste et on la corrige sans toucher aux autres.

**Comment ça marche ici.** Il y a trois rôles :

```mermaid
classDiagram
    class ExercisePicker {
        <<interface>>
        pick(user, quest) PickedExercise[]
    }
    class PickerSelector {
        select(quest) ExercisePicker
    }
    SeriesStarter --> PickerSelector : demande la bonne
    PickerSelector --> ExercisePicker : choisit
    ExercisePicker <|.. BankPicker : la réserve du lieu
    ExercisePicker <|.. MistakePicker : les erreurs de tous les lieux
    ExercisePicker <|.. ExamPicker : les épreuves du DALF
    ExamPicker --> BankPicker : tire dans chaque lieu
```

1. **Le contrat.** `ExercisePicker` est une interface : elle dit *quoi* faire (`pick`, composer une série), pas *comment*.
2. **Les stratégies.** `BankPicker` puise dans la réserve du lieu. `MistakePicker` cherche les questions ratées dans tout le parcours, et prend les plus anciennes. `ExamPicker` compose l'examen blanc.
3. **Le choix.** `PickerSelector` est le seul à savoir quel lieu utilise quelle stratégie :

```php
return match ($quest->getActivity()->getPlace()) {
    Place::Field => $this->mistakes,
    Place::Academy => $this->exam,
    default => $this->bank,
};
```

`SeriesStarter` ne connaît que le contrat. Il écrit `$this->pickers->select($quest)->pick($user, $quest)`, et ne sait pas quelle classe répond.

**Pourquoi maintenant, et pas avant ?** Avec une seule façon de tirer, `ExercisePicker` était une simple classe : une interface aurait ajouté un fichier sans rien simplifier. Le champ est la deuxième façon. C'est le bon moment : on a deux vrais exemples, donc on sait ce qui est commun. C'est la même règle que pour [`DeskLayout`](#factoriser-au-deuxième-usage--desklayout).

**L'académie, la preuve que ça marche.** L'examen blanc est arrivé juste après, comme troisième façon de tirer. Il a fallu une classe, `ExamPicker`, et une ligne dans `PickerSelector`. `BankPicker`, `MistakePicker` et `SeriesStarter` n'ont pas changé : c'est le principe **ouvert/fermé**.

**Une stratégie peut se servir d'une autre.** `ExamPicker` ne recopie pas les règles de tirage : pour chaque épreuve, il demande des questions à `BankPicker`. L'examen propose donc lui aussi d'abord ce qu'on n'a jamais vu.

**La différence avec les lieux côté React.** Là-bas, une stratégie est un objet rempli de textes (`ExerciseGame`), car les lieux changent surtout de contenu. Ici, c'est une classe, car c'est la règle qui change.

Pour aller plus loin : [Strategy, sur Refactoring Guru](https://refactoring.guru/fr/design-patterns/strategy).

### Fonction pure

**Le problème.** Un calcul mélangé à l'affichage est difficile à vérifier : il faut simuler un écran pour le tester.

**L'intérêt.** Une fonction pure donne toujours le même résultat avec les mêmes données, et ne change rien autour d'elle. On la teste en une ligne.

**Comment ça marche ici.** `findRoute(départ, arrivée)` reçoit deux points et renvoie une liste de points. Elle ne connaît ni React ni l'écran.

```ts
expect(findRoute(getPlace('bridge').door, mill)).toEqual([mill])
```

## Les autres choix

### Les phrases sont écrites à l'avance, sans IA

On aurait pu demander à une IA d'inventer des phrases pendant le jeu. On ne l'a pas fait, pour trois raisons :

- **une erreur serait apprise.** Une phrase fausse, ou avec deux bonnes réponses, est pire que pas de phrase. Écrites à l'avance, elles peuvent être relues et corrigées ;
- **chaque explication a une source.** Le lien mène à la page exacte du [Dictionnaire de l'Académie française](https://www.dictionnaire-academie.fr/), ou à celle du [Trésor de la langue française](https://www.cnrtl.fr/definition/), au CNRS. La joueuse peut vérifier. À la bibliothèque, le lien joue un autre rôle : voir [plus bas](#la-bibliothèque--un-texte-pour-plusieurs-séries) ;
- **c'est gratuit et immédiat**, et le jeu marche sans dépendre d'un autre service.

Chaque lieu a 180 phrases, soit trente séries sans jamais revoir la même. Le tirage change à chaque fois : la joueuse a l'impression d'exercices infinis, alors que la réserve est fixe.

**Pourquoi des fichiers JSON ?** Ils se relisent et se corrigent comme du code, et Git garde leur histoire. Ajouter un lieu, c'est ajouter un fichier, sans toucher au PHP. `ExerciseFilesTest` vérifie chaque phrase : au plus un trou ou une expression entre étoiles, quatre choix différents, une explication, un thème et une source. Une simple question n'a ni trou ni étoiles, et chaque texte doit avoir exactement six questions.

Le test vérifie aussi que chaque fichier a **au moins 180 exercices**. Sans cette règle, un fichier vide passait : il n'y avait aucune phrase à contrôler, donc aucune erreur.

### Deux étals au marché : l'examen et la vie de tous les jours

Le marché a 300 mots : 120 sur les grands thèmes du DALF (travail, environnement, santé, médias…), 120 pour écrire un essai (le verbe juste, le nom qui reprend une idée, les formules, le ton soigné) et 60 du français qu'on parle entre amis (« flemme », « boulot », « poser un lapin »).

**Pourquoi les séparer à l'écran ?** Un mot familier est utile dans une conversation, et maladroit dans une copie d'examen. L'étal bleu et l'étal orange montrent la différence **avant** même de répondre. Les explications le répètent, et donnent souvent le mot à écrire à l'examen.

**Comment ça marche.** Les phrases familières ont le thème `everyday`. L'API renvoie le thème avec chaque phrase, et `MarketScene` envoie le client au bon étal.

**D'où viennent les sources ?** On cherche d'abord dans le dictionnaire de l'Académie. Quelques mots familiers n'y sont pas, ou pas dans le bon sens : on utilise alors le Trésor de la langue française. On a vérifié le **sens**, pas seulement le mot, car « bide », « veine » ou « boîte » en ont plusieurs.

L'argot très récent, comme « kiffer » ou « relou », n'est dans aucun des deux. Il est donc laissé de côté : on préfère un mot en moins à un mot sans source.

### Le café : comprendre une expression, pas la traduire

Le café a 315 expressions idiomatiques, comme « rire jaune » ou « couper la poire en deux ». Traduites mot à mot, elles ne veulent rien dire : on apprend leur sens grâce à la phrase autour.

**Deux façons de jouer.** Pour 235 phrases, on lit l'expression en entier et on choisit son sens. Pour les 80 autres, l'expression a un trou, et on retrouve le mot. Comprendre et se souvenir sont deux exercices différents.

**Pourquoi donner le registre ?** Chaque explication dit si l'expression est courante, familière ou soutenue. « Avoir la gueule de bois » se dit entre amis, pas dans une copie.

**Chaque expression est vérifiée** dans le dictionnaire de l'Académie, ou dans le Trésor de la langue française quand il est plus précis. On a contrôlé le sens, et aussi l'origine quand l'explication en donne une. Une origine non confirmée a été retirée. Une expression introuvable, « la cerise sur le gâteau », a été remplacée. Comme au marché, l'argot récent sans source est laissé de côté.

**Un peu de culture générale.** Certaines expressions viennent d'une histoire que tout le monde connaît en France : le tonneau des Danaïdes, l'épée de Damoclès, l'âne de Buridan. L'explication raconte cette histoire en une phrase, car à l'oral du DALF on doit la comprendre sans aide.

**À l'écran**, `CafeScene` montre six habitués, un par phrase. Une bonne réponse sert la tasse, une erreur la renverse. C'est Marius, le patron, qui accueille la joueuse.

### La bibliothèque : un texte pour plusieurs séries

La bibliothèque a 41 textes. Trente sont des textes courts, écrits pour le jeu : chroniques, reportages, tribunes… Onze sont de **vrais articles** de 1 000 à 2 000 mots, signés par des chercheurs. C'est la longueur du DALF, qui donne un texte de 1 500 à 2 000 mots.

**Le problème.** Plusieurs questions parlent du même texte. Si on le range dans `Exercise`, on le recopie à chaque fois. Une faute corrigée dans une copie reste dans les autres.

**La solution : l'entité `Document`.** Le texte est écrit une fois, dans sa table. Chaque question a seulement un lien vers lui. Ce lien est facultatif : au pont, au marché et au café, il vaut `null`, et rien ne change pour eux.

**L'import a deux classes.** `DocumentImporter` lit `data/documents/{parcours}/{lieu}.json` et renvoie les textes rangés par code. `ExerciseImporter` l'appelle en premier, puis relie chaque question à son texte. Une classe, un rôle : la première ne sait rien des questions. Il n'y a toujours qu'une commande à lancer.

**Comment tirer une série ?** On ne peut pas mélanger les questions de six textes : il faudrait tout lire pour une seule réponse. `BankPicker` range donc la réserve comme d'habitude, puis `choose()` regarde le premier exercice :

- s'il n'a pas de texte, on prend les six premiers qui n'en ont pas, et on les mélange ;
- s'il en a un, on prend six questions de **ce** texte, dans l'ordre de leur code. Un long article a deux séries : on donne celle où se trouve ce premier exercice.

Les règles de tri choisissent donc le texte : d'abord un texte jamais lu, puis un texte où l'on s'est trompé.

**De vrais articles, avec leurs droits.** Ils viennent de [The Conversation](https://theconversation.com/fr/republishing-guidelines), qui autorise à les republier, sous la licence [CC BY-ND](https://creativecommons.org/licenses/by-nd/4.0/deed.fr). Il faut citer l'auteur, garder le lien, et ne rien changer au texte : aucun article n'a donc été raccourci ni simplifié. `Publication` transporte ces informations, et `DocumentPage` les affiche sous le titre.

**À l'écran**, `LibraryScene` montre l'étagère en haut et le texte en bas, dans `DocumentPage`. Le texte reste visible jusqu'à la dernière question : on s'entraîne à lire, pas à retenir par cœur. Une bonne réponse remet un livre debout, une erreur le laisse couché. Colette, la bibliothécaire, accueille la joueuse, et Virgule, le chat, dort devant l'étagère.

**Le rayon des leçons.** Une porte mène à sept fiches (`/bibliotheque/lecons`) : l'examen, l'écoute, la lecture, la synthèse, l'essai, les liens entre les idées et l'oral. Chacune finit par un exemple, ses sources, et un bouton vers le lieu où s'entraîner. Les fiches sont dans `lessons.ts`, côté React : elles ne changent pas selon la joueuse, donc l'API n'a rien à savoir. `ExerciseGame` a gagné un champ facultatif, `door`, pour cette porte. Les autres lieux n'en ont pas, et n'ont rien eu à changer.

### Des explications qui disent aussi pourquoi les autres sont fausses

Une seule ligne ne suffisait pas : savoir que « puisque » est juste ne dit pas pourquoi « car » est faux. Au pont, au marché et à l'estrade, l'explication a donc une ligne par mauvaise réponse, quand la raison n'est pas évidente :

```
✗ bien que : il annonce une opposition, et demande le subjonctif.
```

`Explanation` reconnaît le `✗` et range ces lignes à part. Il n'y a ni colonne ni table en plus : c'est un petit format de texte, comme `___` pour un trou.

**Le lien dit ce qu'on va trouver** : « Voir le mot dans le dictionnaire… », « Lire la règle… », « Relire l'article original… », « Lire la transcription complète… ». Pour un texte écrit pour le jeu, c'est « En savoir plus sur ce thème » : la page parle du même sujet, elle ne prouve pas ce que dit le texte.

### La gazette : une synthèse, étape par étape

Au DALF, une synthèse rassemble plusieurs documents en un seul texte, sans donner son avis. On part d'environ 1 000 mots pour en écrire 200 à 240. La gazette la prépare avec 15 dossiers de trois articles, soit environ 900 mots par dossier. Chaque dossier a deux séries :

| Série | Ce qu'on travaille |
| --- | --- |
| Comprendre | La question commune, la thèse, l'accord, la différence, le point de vue de chacun, le rôle d'un exemple |
| Écrire | Ce qu'on garde, la reformulation, la fusion de deux idées, l'introduction, les liens, le plan |

La reformulation est une question ouverte : on écrit sa phrase.

**Des articles inventés, des chiffres vrais.** Les journalistes et les témoins n'existent pas. Les chiffres et les lois, eux, viennent de pages officielles, et le lien sous l'explication y mène.

**Un article dans un paragraphe.** Un dossier est un `Document` dont chaque paragraphe est un article : son titre, sa signature, puis son texte, un par ligne. `parseArticle()`, dans `newspaper.ts`, est seul à connaître ce format. Il n'a fallu ni table ni colonne pour passer de deux témoignages à trois articles.

**À l'écran**, `GazetteScene` montre la une en haut, et `GazetteFile` les articles en bas, avec un onglet par document. On garde l'onglet ouvert d'une question à l'autre. Une bonne réponse imprime un article, une erreur fait une tache d'encre. Solange, la rédactrice en chef, accueille la joueuse.

### Le moulin : écrire un essai, ligne par ligne

Avant, le moulin faisait surtout du vocabulaire, comme le marché. Deux lieux travaillaient la même chose. Les 120 mots de l'essai sont donc partis au marché, et le moulin est devenu un **atelier d'essai**.

Il a 20 sujets. Pour chacun, une série construit l'essai dans l'ordre :

| Étape | Ce qu'on fait |
| --- | --- |
| La question | Trouver le vrai problème derrière le sujet |
| Le plan | Choisir une organisation qui avance |
| L'argument, puis son exemple | Défendre une idée, puis la montrer |
| La concession | **Écrire** : reconnaître un point à l'autre, puis lui répondre |
| La conclusion | **Écrire** : répondre à la question |

S'ajoutent 60 questions sans sujet : le rôle d'une phrase, et les raisonnements qui ne tiennent pas.

**On voit l'essai se faire.** `EssaySheet` ajoute une ligne par réponse, sous le sujet. À la fin de la série, on relit un essai entier. Pour une question ouverte réussie, c'est la phrase de la joueuse qui s'affiche, pas le modèle.

**Côté serveur, rien n'a changé.** Un sujet est un `Document`, comme un texte de la bibliothèque. C'est ce que promet le « O » de SOLID : pour ajouter, on n'a presque rien modifié.

**À l'écran**, `MillScene` montre six sacs. Une bonne réponse fait tourner les ailes et remplit un sac. Une erreur arrête le moulin et perce le sac. Quatre images suffisent pour les ailes : elles font un quart de tour, et comme les quatre ailes sont pareilles, la boucle ne se voit pas. Firmin, le meunier, accueille la joueuse.

### Corriger une réponse écrite, sans IA

**Le problème.** Au DALF, on ne coche pas seulement des cases : on écrit. Mais un programme ne sait pas lire. Une IA saurait, mais elle coûte de l'argent à chaque réponse, et elle peut se tromper avec assurance.

**La solution : la grille du correcteur.** Au vrai examen, le correcteur a une liste d'idées à trouver. `Rubric` fait pareil. Chaque idée a un nom, et des **indices** : des débuts de mots qui la trahissent.

```json
"rubric": {
    "needed": 2,
    "ideas": [
        { "label": "l'effet sur la planète", "clues": ["dechet", "pollu", "climat"] }
    ]
}
```

« dechet » reconnaît « déchet » et « déchets ». On enlève les accents et les majuscules avant de comparer : on corrige les idées, pas l'orthographe.

**Et si l'idée est dite autrement ?** Les indices ne prévoient pas tout. L'écran montre donc la grille, les idées trouvées, une réponse modèle, et un bouton : « Si, je l'ai dit avec d'autres mots ». La joueuse a le dernier mot. `AnswerClaimer` compte alors la réponse juste, et paie ce qui manquait si la série est déjà finie.

**On peut donc tricher.** C'est accepté : on ne triche qu'avec soi-même, et trois séries payées par jour limitent le gain. Se relire avec une grille est aussi un vrai exercice.

**Les limites.** Une réponse peut contenir les bons mots et dire le contraire. Le programme ne voit ni la grammaire ni le style. C'est pour ça que la réponse modèle est toujours affichée.

Il y a 230 questions ouvertes courtes : à la radio, à la bibliothèque, à la gazette, au moulin et à l'estrade. L'académie les reprend, et ajoute [un essai entier](#lessai--se-corriger-soi-même).

### L'estrade : parler devant un jury

À l'oral du DALF, on fait un exposé, puis on débat avec le jury. L'estrade a 220 exercices. Quarante demandent de rédiger ce qu'on dirait : une accroche, un plan, une réponse à une objection du jury, un exemple. Les 180 autres sont en six familles de 30 :

| Famille | Exemple |
| --- | --- |
| Relier ses idées | « J'**aborderai** d'abord la question du coût. » |
| Nuancer | « Il serait **réducteur** de tout expliquer par l'argent. » |
| Les fautes qui s'entendent | « après que » est suivi de l'indicatif |
| Commencer et finir | Quel plan répond le mieux à la question ? |
| Répondre au jury | Que dire quand on a besoin de réfléchir ? |
| Entre amis, ou devant un jury | « J'ai trop la flemme » devient « Je manque de motivation » |

La dernière famille sert à deux choses : comprendre ce que disent des amis, et savoir ce qu'il ne faut pas dire à un examen.

**« Vous » dans les questions, « tu » dans le reste.** À l'estrade, on répète devant un jury, donc les questions vouvoient. Séraphine, elle, tutoie la joueuse.

**À l'écran**, `StageScene` montre six personnes dans le public, une par question. Une bonne réponse la fait applaudir, une erreur l'endort. Une seule image contient les six personnes (en colonnes) et leurs trois attitudes (en lignes) : le CSS la décale pour montrer la bonne case, avec la variable `--seat`. Séraphine, la souffleuse, accueille la joueuse.

**Le micro.** On répète à l'estrade, donc on parle. Après chaque correction, `SpeakAloud` propose de dire la phrase et de se réécouter. Le hook `useMicrophone` utilise [`MediaRecorder`](https://developer.mozilla.org/fr/docs/Web/API/MediaRecorder), qui est dans le navigateur : c'est gratuit, et **rien n'est envoyé**. Le son reste dans la page, et disparaît à la question suivante. Personne ne note : ce serait une promesse qu'on ne sait pas tenir. On s'écoute, et trois questions aident à se juger.

Le hook rend toujours le micro : à l'arrêt, après trois minutes, ou si on quitte la question. Sinon, le voyant du navigateur resterait allumé. Le navigateur ne donne le micro qu'en `https` ou sur `localhost`.

`ExerciseGame` a un champ facultatif, `Practice`, pour ce genre d'exercice en plus. `ExercisePage` l'affiche sans savoir ce que c'est.

**Ce que les sources ne prouvent pas.** La page définit un mot. Elle ne prouve pas un conseil de méthode, comme regarder le jury ou garder une phrase calme. Et pour cinq expressions entre amis, elle donne le mot, mais pas cet emploi : « ça craint », « tu m'étonnes », « ça marche » pour dire d'accord, « genre » comme tic de langage, et « merde » pour souhaiter bonne chance.

### La radio : de vraies voix

La radio a 53 documents, avec de vraies personnes : des accents, des hésitations, des phrases qui repartent. Six questions chacun.

| Documents | Durée | D'où ils viennent |
| --- | --- | --- |
| 50 extraits | 1 min 30 à 3 min | L'émission [Libre à vous !](https://www.libreavous.org), de l'April |
| 3 vidéos | Quelques minutes | [Vie publique](https://www.vie-publique.fr), sur YouTube |

**Que demande-t-on ?** Trois sortes de questions : ce qui est dit, pourquoi c'est dit, et ce qu'il faut déduire. Une déduction n'est pas une interprétation : l'explication cite toujours la phrase de l'extrait qui la prouve. Un script vérifie que chaque citation est dans le texte.

**Qui parle ?** À l'examen, une consigne présente le document. Ici, c'est `introduction` : le nom des personnes et le sujet, avant d'écouter. Une question ne parle donc jamais de quelqu'un qu'on ne connaît pas. Le champ est vide pour les textes à lire, qui se présentent tout seuls.

**Pourquoi pas la voix du navigateur ?** C'était la première version : elle lisait des dialogues inventés. Gratuit, mais on entendait un robot. Or l'épreuve orale du DALF, c'est justement comprendre des gens qui parlent vraiment.

**A-t-on le droit ?** Oui, à une condition : citer. L'émission est sous [Licence Art Libre](https://artlibre.org/), CC BY-SA et GFDL. On peut la couper et la partager, en donnant l'auteur, la licence et la page d'origine. Ces informations sont dans `Publication`, et `RadioShow` les affiche sous chaque extrait. Les vidéos, elles, restent chez YouTube : on les montre dans un `iframe`, sans les copier. Les [règles de YouTube](https://developers.google.com/youtube/terms/developer-policies) interdisent d'en extraire le son.

**Comme à l'examen.** `ExamPlayer` suit le déroulé des documents courts du DALF : on lit les questions, on écoute une fois, on finit de répondre. L'examen donne moins d'une minute, pour deux à cinq questions. Ici, il y en a six, alors le temps suit leur nombre. `listening.ts` contient le calcul :

| | Par question | Pour six questions |
| --- | --- | --- |
| Lire, avant l'écoute | 15 s | 1 min 30 |
| Répondre, après l'écoute | 25 s | 2 min 30 |

Une première version avait aussi des extraits de 8 minutes, écoutés deux fois. C'est l'autre exercice de l'épreuve, mais c'était trop lourd pour un jeu.

La bande ne revient pas en arrière. Le compte à rebours, lui, ne bloque rien : à zéro, l'écoute se lance, mais on peut finir de répondre. Et si on préfère, `FreePlayer` laisse mettre en pause, ralentir et reculer de cinq secondes. C'est lui qui s'affiche après la dernière réponse.

**`Countdown` compare à l'heure.** Compter « moins un » chaque seconde semble plus simple, mais un onglet caché ralentit les minuteurs. L'heure, elle, ne ralentit pas.

**Un seul endroit parle au lecteur audio.** `useRecording` écoute les événements du navigateur (`onplay`, `onpause`, `ontimeupdate`) au lieu de deviner. Si le casque met la lecture en pause, l'écran le sait.

**La musique s'efface devant la voix.** Pendant une émission, elle descend à 15 % de son volume, puis remonte à la fin, à la pause, ou si on quitte la page. Elle baisse vite et remonte plus lentement : un retour brusque ferait sursauter. `useQuietMusic(isListening)` s'en charge, et il est appelé dans `RadioShow`, le composant que partagent la radio, le champ et l'académie. Avant, il était dans `RadioScene` : au champ, la musique jouait par-dessus la voix. Avec une vidéo YouTube, on ne sait pas quand elle tourne, donc la musique reste basse tant que la vidéo est à l'écran.

**Le volume se règle pendant l'écoute.** `VolumeSlider` ne connaît que deux choses : un volume, et une fonction à appeler quand il change. Il sert donc aux deux lecteurs. `useRecording` applique le volume et le confie à `useSound()`, qui le garde avec les autres réglages de la joueuse. Sur iPhone, Apple ne laisse pas un site [changer le volume](https://developer.apple.com/library/safari/documentation/audiovideo/conceptual/using_html5_audio_video/Device-SpecificConsiderations/Device-SpecificConsiderations.html) : là, on utilise les boutons du téléphone.

**Le texte se cache, mais il n'est jamais perdu.** Il s'affiche à la fin, avec le bouton « Je préfère lire le texte », ou tout de suite si le son ne se lance pas. Personne n'est donc bloqué : ni sans haut-parleur, ni avec un problème d'audition. Pour les vidéos, c'est un résumé, et un lien vers la transcription officielle.

**Le poids.** Les 50 fichiers pèsent 39 Mo. Ils sont dans `frontend/public/recordings`, et le navigateur ne charge que celui qu'on écoute.

**À l'écran**, `RadioScene` montre le studio : les bobines du magnétophone tournent pendant l'écoute. Une bonne réponse range une bobine, une erreur emmêle la bande. Rosalie, la preneuse de son, accueille la joueuse.

### Le champ : reprendre ses erreurs

Une question ratée quelque part dans le village pousse au champ. On la reprend, et une bonne réponse la fait disparaître. Une nouvelle erreur la laisse : elle reviendra.

**Les plus anciennes d'abord.** Ce sont elles qu'on est en train d'oublier. `MistakePicker` en prend six au plus, puis les mélange.

**Une réponse compte partout.** `findAnswers()` cherche les réponses selon la quête **de l'exercice**, pas celle de la série. Une erreur du pont corrigée au champ est donc corrigée au pont aussi : elle n'y passera plus parmi les ratées.

**La série mélange les lieux.** Avant, l'API donnait un seul `document` par série. Au champ, une question peut venir de la bibliothèque et la suivante du pont. `place` et `document` sont donc maintenant sur chaque exercice. L'écran affiche le lieu à côté du numéro de la question.

**Montrer le texte comme dans son lieu.** `ExerciseDocument` choisit selon le lieu : une émission à écouter, les articles de la gazette, ou un texte à lire. Pour ça, `RadioShow` et `GazetteFile` sont sortis de `RadioScene` et de `GazetteScene`. Encore une fois, on extrait au deuxième usage.

**Le paiement.** Ailleurs, une phrase déjà vue rapporte moitié. Au champ, tout est déjà vu, et réviser est justement le travail demandé : c'est payé en entier. L'enum `Place` porte cette règle, avec `isMadeForReview()`. Deux protections évitent d'en abuser :

- on divise le gain par six au moins. S'il ne reste qu'une erreur, la corriger rapporte 2 sous, pas 10 ;
- la limite de trois séries payées par jour s'applique aussi.

**Quand il n'y a rien à réviser**, l'API répond 404. `startSeries()` renvoie alors `null` au lieu d'une erreur, et Gaspard, le jardinier, félicite la joueuse.

**À l'écran**, `FieldScene` montre une pousse par erreur. Une bonne réponse donne une récolte, une erreur laisse l'herbe pousser.

### L'académie : un examen blanc

L'académie reprend les quatre épreuves du DALF C1, en 24 questions et un essai :

| Épreuve | Questions | Viennent de |
| --- | --- | --- |
| Compréhension de l'oral | 6 | la radio |
| Compréhension des écrits | 6 | la bibliothèque |
| Production écrite | 3 + 3, et un essai | la gazette, le moulin et l'académie |
| Production orale | 6 | l'estrade |

**Le barème est celui du vrai examen** : chaque épreuve est sur 25, il faut 50 sur 100, et au moins 5 à chaque épreuve. Il est donné par [France Éducation international](https://france-education-international.fr/en/article/dalf-c1), qui organise le DALF. Un très bon total ne suffit donc pas si une épreuve est ratée.

**`exam.ts` contient ces règles**, dans des fonctions pures. `gradeExam` reçoit les réponses et renvoie les quatre notes, le total et le résultat. On teste les cas limites sans écran : 50 pile, ou un bon total avec une épreuve sous 5. Chaque note est arrondie : trois bonnes réponses sur six donnent 13 sur 25.

**On y rédige.** Quand un lieu ne donne que trois questions, `ExamPicker` garde d'abord celles où l'on écrit. `pickForExam()` part d'une question ouverte, quand le lieu en a une : il y en a donc dans chaque examen, à l'oral, à l'écrit et dans l'essai. Pendant l'examen, on ne sait pas si la réponse a été reconnue. À la fin, les fiches montrent la grille, et on peut réclamer une idée : la note et les sous suivent.

**Aucune correction avant la fin.** `useSeries` reçoit `showsCorrections`, faux à l'académie : il passe tout de suite à la question suivante. Pendant l'examen, un carreau du vitrail dit seulement qu'on a répondu. À la fin, il se colore en juste ou en faux.

**Un objet à la place de trois paramètres.** `useSeries` reçoit maintenant `{ placeId, showsCorrections, onCoinsChange }`. Avec `useSeries('academy', false, updateCoins)`, on ne sait pas ce que veut dire `false`. Avec des noms, l'appel se lit tout seul.

**À l'écran**, `AcademyScene` montre la salle et ses quatre vitraux, un par épreuve. `ExamResult` affiche le relevé de notes. Hortense, la présidente du jury, vouvoie la joueuse : c'est un examen.

**Les limites.**

- **Ce n'est pas le vrai examen.** On rédige un essai, mais pas une synthèse entière, et on ne parle pas devant un jury. Une bonne note dit qu'on connaît la méthode, pas qu'on aura le diplôme.
- **La solution arrive quand même dans le navigateur** après chaque réponse, comme partout. C'est l'écran qui la cache. En ouvrant les outils du navigateur, on peut la lire, mais trop tard pour changer sa réponse.

### L'essai : se corriger soi-même

**Le besoin.** Au DALF C1, on écrit un essai d'au moins 250 mots. La joueuse voulait l'écrire seule, puis découvrir une correction, et décider elle-même s'il est réussi.

**Pourquoi pas les indices ?** Ils trouvent une idée dans deux phrases. Dans une page entière, ils trouveraient toujours quelque chose, et diraient « juste » à un mauvais texte. Un essai a donc des critères **sans indices** : la correction automatique ne le valide jamais, et `AnswerClaimer` fait le reste. Aucune nouvelle route n'a été nécessaire.

**Un seul champ de plus**, `Rubric::$minWords`. S'il est vide, c'est une question courte. S'il vaut 250, l'écran montre une grande feuille et un compteur de mots.

**La grille est celle du DALF** : l'argumentation, l'organisation, le ton, le vocabulaire et la grammaire. Elle vient de la [grille officielle](https://france-education-international.fr/document/grille-pe-c1). Il faut quatre critères sur cinq pour valider.

**La moitié de la note d'écriture.** Dans la grille officielle, la synthèse et l'essai valent chacun 12,5 points. `gradeExam()` compte donc l'essai comme les six autres questions réunies.

**Ne pas perdre une heure de travail.** `EssayEditor` enregistre le brouillon dans le navigateur (`localStorage`) à chaque frappe, et l'efface quand la copie est rendue. On peut aussi rendre une copie blanche, après une confirmation : sinon, un jour sans temps bloquerait la tournée.

**Pas au champ.** Une page entière ne se réécrit pas entre deux questions de révision : `findCourseAnswers()` laisse l'académie de côté. L'essai non validé reviendra à l'académie.

Les 20 essais modèles suivent les 20 sujets du moulin : on y prépare ses idées, puis on les rédige ici. Un test vérifie que chaque modèle atteint 250 mots.

### Une table à la place des `if`

**Le problème.** `Explanation` choisissait le texte du lien avec un `if` par site. L'Académie a deux sites, puis il y a eu le Trésor de la langue française, puis Larousse : un `if` de plus à chaque fois.

**La solution** est une table, qui associe une adresse à un texte :

```ts
return SOURCE_LABELS[hostname] ?? `En savoir plus sur ce thème : …`
```

Ajouter un dictionnaire, c'est ajouter une ligne de données, sans toucher à la règle. Et on compare l'adresse exacte du site, au lieu d'en chercher un morceau : `dictionnaire-academie.fr` et `academie-francaise.fr` ne peuvent plus être confondus.

Larousse sert pour une seule expression, « manger son chapeau » : elle n'est ni à l'Académie, ni dans le Trésor.

### Supprimer le code qui ne sert plus

**Le problème.** Au début, aucun lieu n'avait d'exercices. Un bouton « Terminer la quête » payait la joueuse, sans rien vérifier. L'estrade était la dernière quête à l'utiliser.

**Ce qui est parti** : le bouton, la route `POST /api/quests/{id}/complete`, `QuestCompletionController`, `QuestCompleter`, ses deux exceptions, son test, et le champ `hasExercises` de l'API.

**Pourquoi ne pas le garder « au cas où » ?** Du code inutile doit quand même être lu, testé et corrigé. Ici, il laissait aussi une route qui donne des sous sans travail. S'il fallait le retrouver, il est dans l'historique de Git.

**Ce qui reste** : l'entité `QuestCompletion`. `AnswerRecorder` la crée à la fin de la première série, et l'API s'en sert pour remplir `completed`. L'écran ne l'affiche plus : les tickets du jour sont plus utiles.

### Factoriser au deuxième usage : `DeskLayout`

**Le problème.** La bibliothèque et la gazette ont la même pièce : un mur avec un décor, un bureau avec ce qu'on lit, et une phrase tant qu'il n'y a rien à lire. Copier ce CSS et ce HTML obligerait à corriger chaque défaut deux fois.

**La solution** est la composition, comme pour [`RoomLayout`](#composition--une-mise-en-page-à-remplir) : `DeskLayout` dessine la pièce, et chaque lieu la remplit.

```tsx
<DeskLayout wall={shelves} hint="Commence, et je pose un texte sur ton bureau.">
  {document && <DocumentPage document={document} />}
</DeskLayout>
```

`wall` est le décor du haut, `children` ce qu'on lit, `hint` la phrase d'attente. `DeskLayout` ne sait pas s'il montre des livres ou un journal.

**Pourquoi pas dès la bibliothèque ?** Avec un seul lieu, on aurait deviné ce que le deuxième allait demander, et souvent on devine mal. On écrit d'abord le code simple. Quand un deuxième lieu en a besoin, on voit ce qui est vraiment commun, et on l'extrait à ce moment-là.

### Un seul fichier connaît le format des phrases

**Le problème.** Une phrase a un trou (`___`), une expression entre étoiles (`*rire jaune*`), ou rien de tout ça si c'est une simple question. Deux composants doivent le savoir : `ExerciseCard`, qui affiche la phrase, et `SeriesResult`, qui affiche les corrections. Si chacun découpe le texte de son côté, un changement de format en casse un sur deux.

**L'intérêt.** `exercises/sentence.ts` est le seul endroit qui connaît `___` et `*`. Il contient deux fonctions pures, testées sans écran :

- `parseSentence(phrase)` renvoie ce qui est avant, l'expression ou `null`, `hasGap`, qui dit s'il y a un trou, et ce qui est après ;
- `getCorrectedSentence(phrase, solution)` écrit la correction : la phrase complétée, ou « expression » : son sens, ou la question suivie de sa réponse.

**Pourquoi ne pas ajouter un champ « type » en base ?** La phrase dit déjà tout : un trou, des étoiles, ou aucun des deux. Un champ en plus pourrait la contredire. Ainsi, le café n'a demandé aucun changement dans l'API ni dans la base, à part sa quête.

### Une série commence par ce qu'on n'a jamais vu

Dans les huit lieux qui ont leur réserve, `BankPicker` range toute la réserve, puis prend les six premières phrases :

| Rang | Phrases | Pourquoi |
| --- | --- | --- |
| 1 | Jamais vues | On découvre toute la réserve avant de répéter |
| 2 | Ratées la dernière fois | Ce sont elles qu'il faut retravailler |
| 3 | Réussies il y a longtemps | On les a peut-être oubliées |
| 4 | Réussies récemment | Elles peuvent attendre |

Dans chaque groupe, l'ordre est mélangé avec `shuffle()`. Deux règles s'ajoutent :

- **le thème faible passe devant.** `ThemeAnalyzer` cherche le thème le plus raté : cause, condition ou but au pont, travail ou santé au marché, émotions au café, sous-entendu ou ton à la bibliothèque, accord ou plan à la gazette, verbe ou ton au moulin, nuance ou faute à l'estrade, ton ou sous-entendu à la radio… Il faut au moins trois réponses pour juger, et moins de 80 % de réussite sur les dix dernières. Dans chaque groupe, deux phrases de ce thème passent en premier ;
- **pas deux fois la même réponse** dans une série, tant que c'est possible : la deuxième phrase serait trop facile.

**L'ordre de ces règles compte.** Les réponses répétées sont repoussées à la fin **de leur groupe**, pas à la fin de toute la liste. Sinon, vers la trentième série, une phrase jamais vue passait derrière une phrase déjà réussie, seulement parce que sa réponse était déjà prise. C'est ce que vérifie `testNewSentencesComeFirstEvenWithTheSameConnector`.

Chaque classe a un rôle : `BankPicker` range, `AnswerHistory` se souvient, `ThemeAnalyzer` observe, `SeriesStarter` enregistre. Le tirage se teste donc sans base de données.

### Combien rapporte une série

Une série parfaite rapporte le gain de la quête : 20 sous au pont, au moulin et à l'estrade, 10 au marché et au café, où l'activité est plus facile, et 30 à la bibliothèque, à la gazette et à la radio, où il faut d'abord lire ou écouter. Le champ rapporte 10 sous pour six erreurs corrigées, et un examen blanc parfait 180, dont un cinquième pour l'essai. Les sous suivent le temps passé : la compréhension écrite était prévue pour 30 minutes, l'écoute pour 20, l'exposé pour 60, la synthèse et l'essai pour 75. Mais lire et répondre à six questions prend environ 15 minutes, et six questions du moulin ou de l'estrade environ 10. Les migrations ont donc changé ces durées, sinon une série aurait payé 60 sous à la bibliothèque, 120 à l'estrade, et 150 à la gazette ou au moulin. L'académie est passée de 330 à 30 minutes pour la même raison, puis à 60 quand l'essai est arrivé. Avec les 20 sous du pont : chaque bonne réponse vaut une part égale, une erreur vaut zéro, et rien n'est jamais retiré.

```
gain = arrondi(20 × parts gagnées / 6)
```

| Bonnes réponses, phrases nouvelles | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sous | 20 | 17 | 13 | 10 | 7 | 3 | 0 |

Une phrase **déjà vue** vaut une demi-part, sauf [au champ](#le-champ--reprendre-ses-erreurs) : réviser reste utile, mais découvrir rapporte plus.

**Trois séries payées par jour et par lieu, mais pas au même prix.** La première est payée en entier, les deux suivantes à moitié. On peut donc rejouer dans un lieu qu'on aime, sans que la journée rapporte trop : 540 sous au plus, examen compris. L'enum `PayRate` porte ces tarifs (entier, moitié, rien), et `SeriesPricer` l'applique. Une série garde le tarif du jour où elle a été finie : une réponse réclamée le lendemain est payée au même prix.

Le nombre de séries est **calculé, jamais stocké** : `SeriesAllowance` compte celles qui sont finies depuis le matin. Il n'y a donc aucun compteur à remettre à zéro.

### La tournée, puis la nuit

**Le besoin.** Avant, chaque lieu ouvrait sa nuit dès que ses trois séries étaient faites. Il pouvait faire nuit au pont et jour au marché. On voulait une seule nuit, pour tout le village, qui récompense d'être passée partout.

**La règle.** Une série finie dans chacun des huit lieux où l'on apprend termine la **tournée**. Alors seulement, un bouton propose de laisser tomber la nuit. Elle ne tombe jamais seule : on peut préférer rester en plein jour et finir ses séries payées. La nuit, on s'entraîne partout sans limite et sans sous, les clientes dorment, et la mercerie n'ouvre plus qu'à la sonnette.

**Deux lieux à part.** Le champ sert à réviser, et l'académie fait la synthèse de tout le reste : ils ne retiennent pas la nuit, et on y va quand on veut. L'examen se passe **une fois par jour**, de jour comme de nuit, et il est toujours payé en entier. C'est l'enum `Place` qui le dit, avec `isPartOfRound()`, `isExam()` et `getPaidSeriesPerDay()`. Les services lui posent la question, au lieu de comparer eux-mêmes le nom du lieu : si la règle change, elle change à un seul endroit.

**Trois petites classes, une question chacune.**

| Classe | Sa question |
| --- | --- |
| `VillageDay` | Quand la journée a-t-elle commencé ? Fait-il nuit pour cette joueuse ? |
| `VillageRound` | Quels lieux manquent à la tournée ? |
| `SeriesAllowance` | Cette série est-elle encore payée, et à quel tarif ? |

**La journée commence à 4 h, heure de Paris.** À minuit, quelqu'un qui joue le soir verrait ses séries revenir en pleine partie. À 4 h, presque personne ne joue.

**Une date plutôt qu'un oui ou non.** `User.nightFellAt` garde le moment où la nuit est tombée. Il fait nuit si cette date est après 4 h du matin. Le lendemain, la même date est trop vieille, et le jour revient tout seul. Avec une colonne `isNight`, il aurait fallu une tâche programmée pour la remettre à faux.

**Le serveur refuse, l'écran explique.** Démarrer une quatrième série de jour donne une 409 (`PlaceClosedException`), et la nuit avant la fin de la tournée aussi (`RoundNotFinishedException`). `NightNotice` dit donc, au bon endroit, quels lieux manquent. Sur la carte, `DayTracker` montre la même chose avec un soleil qui descend.

**À l'écran**, la carte de nuit est une deuxième image. Les animations changent avec elle : fenêtres allumées, phare, lucioles, ronflements. `ambiences.ts` les décrit toujours comme des données : il y a une liste pour le jour et une pour la nuit.

**La nuit ne tombe qu'une fois.** L'animation se joue quand on appuie sur le bouton, et jamais en revenant d'un lieu. `lastDay.ts` garde dans `sessionStorage` la dernière réponse du serveur : chaque écran s'ouvre tout de suite de jour ou de nuit, puis vérifie. Sans cette mémoire, on verrait un éclair de jour à chaque changement de page. On l'efface à la déconnexion.

**La sonnette de nuit.** Fermer la mercerie toute la nuit punissait un simple oubli : sans fil, plus de couture jusqu'au matin. Lucette se relève donc pour les tissus, le fil et les boutons, 20 % plus cher. Le jour reste le meilleur moment pour acheter, mais on n'est jamais bloqué. Les outils et la déco attendent le matin, et l'API refuse de les vendre la nuit (`ShopClosedException`, 409).

`MaterialPricer` est le seul à connaître ce tarif. La liste affichée, l'achat à l'unité et l'achat de tout ce qui manque pour un vêtement passent par lui : le prix montré est toujours le prix payé, et React n'a aucun calcul à refaire. Le prix de revente, lui, ne bouge pas la nuit.

**On prévient avant.** Le bouton « Laisser tomber la nuit » ouvre d'abord `ClosingDialog` : Lucette annonce qu'elle ferme, et propose d'y passer. C'est un vrai `<dialog>`, donc la touche Échap et le piège du focus sont gérés par le navigateur.

**La lumière d'une pièce est une image.** `RoomLayout` multiplie le décor par une couleur : le blanc ne change rien, le bleu assombrit. Dans l'atelier, au lieu d'un bleu uni, chaque décor donne sa propre image avec la variable CSS `--night-light`, dorée autour de la lanterne et bleue dans les coins. Un nouveau décor n'a donc qu'une ligne de CSS à écrire. Le temps et l'avancement d'un mini-jeu restent en pleine lumière.

**Sur un téléphone, la boîte de dialogue a une taille fixe**, la même pour tous les lieux, et la carte s'arrête où elle commence. Avant, un texte long recouvrait la moitié du village. `display: contents` efface les deux blocs de la boîte sans changer le HTML, et une seule grille range le portrait, le titre, le gain et le bouton. Téléphone couché, la boîte passe à droite.

### Le carnet : ce que je sais déjà

**Le besoin.** Les sous disent qu'on a joué, pas ce qu'on a appris. Le carnet, dans son onglet « Mes progrès », montre les 67 thèmes de français du parcours, rangés en huit catégories. Chaque thème est une pièce de tissu : cousue quand il est su, rayée quand il est à reprendre, vide quand il reste à découvrir.

**Rien de nouveau n'est enregistré.** Toutes les réponses sont déjà dans `series_exercise`. Le carnet les relit et calcule. Il est donc juste dès le premier jour, même pour les comptes créés avant lui, et il ne peut pas se contredire avec les séries.

**Quand un thème est-il su ?** Quand 80 % des **dix dernières réponses** sont bonnes, avec au moins trois réponses. Une seule bonne réponse peut être un coup de chance. Et si toutes les réponses comptaient, quelqu'un qui a tout raté au début devrait répondre juste pendant des semaines avant de voir son progrès. Ces chiffres sont un choix du jeu, pas une règle officielle du DALF.

**Une règle, un seul endroit.** `ThemeAnalyzer` cherchait déjà le thème le plus faible pour composer les séries. Le carnet a besoin de la même règle. Elle est donc passée dans un value object, `ThemeResult`, et les deux l'utilisent. Quand le carnet dit « à reprendre : la concession », le pont propose vraiment plus de concessions.

**L'API donne des codes, React donne les mots.** L'API répond `bridge`, `concession`, `weak`. Le nom français, la couleur du tissu et le lien vers le lieu sont dans `chapters.ts`. Changer un mot ne demande pas de toucher au PHP.

**Le lieu compte autant que le thème.** « Culture » existe au marché et au café, « détail » à la bibliothèque et à la radio. `ProgressBook` range donc les réponses par lieu avant de les compter.

**Pas seulement une couleur.** Uni, rayé, en pointillé : chaque état a son motif et son texte. Quelqu'un qui distingue mal les couleurs lit le carnet aussi bien. C'est une règle d'accessibilité, [expliquée par MDN](https://developer.mozilla.org/fr/docs/Web/Accessibility/Guides/Understanding_WCAG/Perceivable/Use_of_color).

### La solution n'est envoyée qu'après la réponse

Tout ce qui arrive dans le navigateur peut être lu, même si React ne l'affiche pas. `SeriesExerciseResponse` laisse donc `solution`, `explanation` et `source` à `null` tant que la phrase n'a pas de réponse. Les choix sont aussi rangés par ordre alphabétique : si la bonne réponse était toujours la première, on le verrait vite.

**Contre le double clic**, `AnswerRecorder` verrouille la joueuse **avant** de lire la phrase. La deuxième requête attend, voit la première réponse, et reçoit une 409. On ne peut donc ni changer d'avis après avoir lu la correction, ni être payée deux fois.

### Mot de passe oublié : un lien, pas un mot de passe

**Pourquoi ne pas envoyer l'ancien mot de passe ?** Parce que personne ne le connaît. La base ne garde qu'un hachage, qu'on ne peut pas relire à l'envers. On envoie donc un lien qui donne le droit d'en choisir un nouveau.

**Pourquoi un bundle ?** Un code secret mal tiré ou mal rangé, et n'importe qui peut prendre un compte. [`symfonycasts/reset-password-bundle`](https://github.com/SymfonyCasts/reset-password-bundle) est relu et utilisé par beaucoup de monde. Il se charge du code, de sa durée et de son rangement. Il ne reste à écrire que ce qui est propre au jeu : le mail et les réponses de l'API.

**Le code du lien n'est pas dans la base.** La table garde une moitié pour retrouver la demande, et seulement l'empreinte de l'autre. Quelqu'un qui volerait la base ne pourrait pas fabriquer un lien.

**Un lien dure une heure et sert une fois.** Une fois le mot de passe changé, la demande est effacée. Un vieux mail oublié dans une boîte ne donne plus accès à rien. L'API répond alors 410, « Gone » : le lien a existé, il ne reviendra pas.

**La réponse est toujours 202.** Si l'API disait « ce compte n'existe pas », on pourrait tester des emails un par un pour savoir qui joue. Elle dit donc la même chose dans tous les cas. L'inscription, elle, répond encore « cet email est déjà pris » : c'est plus clair pour la joueuse, et c'est une limite connue.

**Un mail toutes les cinq minutes au plus** pour un même compte, sinon on pourrait remplir la boîte de quelqu'un. Si le mail ne part pas, `PasswordResetter` efface la demande : sans cela, la joueuse devrait attendre cinq minutes un lien qu'elle n'a jamais reçu.

**Deux services, deux raisons de changer.** `PasswordResetter` connaît les règles, `PlayerMailer` connaît le mail. Changer le texte ou le dessin du mail ne touche pas aux règles. C'est le S de SOLID.

**`MailerInterface` et non un service de mail précis.** Le code demande « envoie ce mail », sans savoir par qui. `MAILER_DSN` choisit : Mailpit en développement, rien du tout pendant les tests, un vrai service en production. C'est le D de SOLID : dépendre d'un contrat, pas d'un outil.

**Une limite à connaître.** Un token de connexion déjà donné reste valable jusqu'à sa fin, même après un changement de mot de passe, car l'API ne garde aucune session.

### Confirmer son adresse : un lien signé

**Pourquoi confirmer ?** Sans cela, on peut s'inscrire avec une faute de frappe, ou avec l'adresse de quelqu'un d'autre. Le jour où on oublie son mot de passe, le lien part alors dans la mauvaise boîte. Ouvrir le mail prouve que l'adresse est la bonne.

**Une signature à la place d'une table.** Le lien contient le numéro du compte, une date de fin et une signature. Elle est calculée à partir du reste du lien et de `APP_SECRET`, que seul le serveur connaît. Changer un chiffre dans l'adresse rend la signature fausse. Il n'y a donc rien à enregistrer ni à nettoyer. C'est `UriSigner`, déjà dans Symfony ([documentation](https://symfony.com/doc/7.4/routing.html#signing-uris)). Dans Laravel, ce sont les *signed URLs*.

**Pourquoi pas la même chose pour le mot de passe ?** Parce que ce lien-là doit servir **une seule fois**, et il faut une trace en base pour s'en souvenir. Confirmer deux fois ne change rien : l'action est **idempotente**. C'est même utile, car certaines boîtes mail ouvrent les liens avant nous pour les vérifier.

**Un gardien à la connexion.** `ConfirmedEmailChecker` remplit le contrat `UserCheckerInterface` de Symfony ([documentation](https://symfony.com/doc/7.4/security/user_checkers.html)) : le code de la connexion ne change pas, on lui ajoute une règle. Elle passe **après** le mot de passe. Sinon, il suffirait d'essayer une adresse pour apprendre qu'un compte existe.

**Un nouveau mot de passe confirme aussi l'adresse.** Il faut ouvrir un mail pour le changer, donc la preuve est déjà faite.

**Les comptes d'avant sont confirmés par la migration.** Ils n'ont jamais reçu de lien : sans cela, leurs joueuses seraient bloquées dehors.

**Une limite à connaître.** Si le serveur de mail tombe, plus personne ne peut s'inscrire. Les joueuses déjà confirmées, elles, ne voient aucune différence.

### Cinq essais, puis on attend

Sans limite, un programme peut essayer des milliers de mots de passe à la minute. Après cinq erreurs sur un même compte, depuis la même adresse, la connexion se ferme cinq minutes. C'est `login_throttling`, une option de Symfony : deux lignes dans `security.yaml`, et le composant `symfony/rate-limiter`.

**Un événement pour changer la réponse.** Par défaut, l'API répondrait 401, comme pour un mauvais mot de passe, et la joueuse continuerait d'essayer pour rien. Le bundle Lexik annonce chaque échec avec un événement. `LoginFailureListener` l'écoute, et répond 429, « trop de requêtes », seulement dans ce cas. C'est le pattern **Observer** : celui qui annonce ne connaît pas ceux qui écoutent, donc on ajoute une réaction sans modifier le bundle. Dans Laravel, c'est la même chose avec les events et les listeners.

**Reconnaître chaque joueuse.** En ligne, toutes les requêtes arrivent par Caddy, le serveur web du VPS, donc avec son adresse. La vraie est dans l'en-tête `X-Forwarded-For`. `trusted_proxies` dit à Symfony de la croire, mais seulement si elle vient d'un serveur du réseau privé : sinon, n'importe qui pourrait en inventer une nouvelle à chaque essai.

### Commencer un vêtement : tout ou rien

Un vêtement en deux couleurs retire jusqu'à quatre lignes de stock : le tissu, la deuxième couleur, le fil et les boutons.

```php
foreach ($this->planner->listNeeds($plan) as $need) {
    $this->stock->take($user, $need->material, $need->color, $need->quantity);
}
```

**Pourquoi une liste ?** Un coupon n'a qu'une couleur. Chaque ligne de la liste vise donc une ligne différente de `user_material`. La deuxième couleur et les boutons n'y sont que si le vêtement en a.

**Et s'il manque du fil à la fin ?** Le tissu a déjà été retiré en mémoire, mais `NotEnoughMaterialException` annule la transaction : rien n'est enregistré. C'est ce que vérifie `testNothingIsTakenWhenThreadIsMissing`.

**Le verrou est le même que pour les achats** : la ligne de la joueuse. Acheter du fil dans un onglet et coudre dans un autre se font donc l'un après l'autre.

Une ligne de stock arrivée à zéro est supprimée. « Pas de ligne » veut dire « rien en stock » : il n'y a pas deux façons de dire la même chose.

### Une seule liste de courses, pour commencer et pour acheter

« Commencer » retire les matières d'un vêtement. « Acheter ce qu'il manque » achète celles qu'on n'a pas. Les deux ont besoin de la même liste. Écrite deux fois, elle finirait par être différente : on achèterait quatre boutons, puis le jeu en demanderait cinq.

`GarmentPlanner::listNeeds()` est donc le seul endroit, côté serveur, qui sait ce qu'il faut pour un vêtement. `CreationStarter` et `GarmentSupplier` lui posent la question.

**`GarmentSupplier` ne refait pas l'achat.** Il compte ce qui manque, puis appelle `MaterialPurchaser`, qui connaît déjà les règles : outil, place, prix, sous. Une nouvelle règle d'achat s'appliquera aux deux façons d'acheter.

**Tout ou rien, là aussi.** `MaterialPurchaser` ouvre déjà une transaction à chaque achat. `GarmentSupplier` en ouvre une autour. Si le troisième achat est refusé, les deux premiers sont annulés avec lui. C'est ce que vérifie `testSupplyBuysNothingWhenOneMaterialDoesNotFit`. Avec trois requêtes envoyées par React, on pourrait se retrouver avec le tissu, sans le fil et sans les sous.

React calcule aussi le prix et ce qui bloque, dans `purchase.ts`. C'est seulement pour l'affichage : le serveur refait le calcul, et ne reçoit jamais de prix.

### Un établi avec un nombre de places

Commencer un vêtement sort ses matières des rangements. Sans limite, on pouvait donc empiler les vêtements commencés, et la place des rangements ne servait plus à rien.

`Workbench` répond à deux questions : combien de vêtements en cours sont permis, et l'établi est-il plein ? C'est un, puis cinq avec l'étagère **et** le panier. Le bocal n'est pas demandé.

**Pourquoi une classe à part ?** Deux endroits posent la question : `CreationStarter` pour refuser, et `CreationController` pour afficher « En cours : 1 / 5 ». Avec une seule classe, l'écran et le refus ne peuvent pas être en désaccord.

La vérification se fait **après** le verrou, comme pour la place des matières. Sinon, deux clics au même instant verraient tous les deux une place libre.

### La couleur des boutons : obligatoire, ou ignorée

Une écharpe n'a pas de boutons, un gilet en a toujours. `StartCreationRequest` ne peut pas le vérifier : elle ne connaît pas le modèle. C'est donc `GarmentPlan` qui décide, avec `$pattern->hasButtons()` :

- le modèle a des boutons, mais aucune couleur n'est envoyée : `MissingButtonColorException`, traduite en 422 ;
- il n'en a pas : la couleur est remplacée par `null`, et aucun bouton n'est retiré du stock.

### Des boutons comptés un par un

Au début, on achetait une planche de boutons par vêtement. Maintenant, chaque modèle a son nombre, le même que dans le mini-jeu : trois pour un coussin, quatre pour un gilet ou un manteau, cinq pour une chemise. Il est enregistré dans la colonne `buttons` de `pattern`, comme `spools` pour les bobines.

`hasButtons()` veut donc dire « plus de zéro bouton ». Attention en ajoutant un modèle : le nombre de boutons et l'étape `buttons` sont deux données séparées, et il faut remplir les deux.

La migration transforme chaque planche déjà achetée en cinq boutons, et le prix passe de 10 à 2 sous. Personne ne perd rien.

### Les boutons arrivent par la migration

Les premières matières viennent des fixtures. Mais les recharger vide la base, comptes compris. La migration ajoute donc elle-même la ligne « Boutons », et une base déjà remplie la reçoit sans rien perdre. Les fixtures la contiennent aussi : elles vident la table avant de la remplir, il n'y a donc pas de doublon.

Dans `creation`, `button_color` peut être vide : les vêtements commencés avant n'en ont pas. Leurs boutons sont dessinés en moutarde.

Le bocal, les nouvelles décorations et les papiers peints en vente arrivent de la même façon.

### Les matières partent au départ, pas à la fin

On aurait pu retirer les matières quand le vêtement est fini. Mais on pourrait alors commencer trois manteaux avec le fil d'un seul. En les prenant au départ, un vêtement laissé en suspens a déjà ce qu'il lui faut.

### Le modèle et la création sont deux choses

`Pattern` est la recette, la même pour toutes les joueuses. `Creation` est le vêtement d'une joueuse, avec ses couleurs. C'est la même séparation que `Item` et `UserItem`.

`Creation` ne copie ni le nom ni les étapes : elle pointe vers son modèle.

**Pas de contrainte unique ici.** `UserItem` en a une, car on n'achète un outil qu'une fois. Mais coudre deux écharpes identiques est normal.

**Pas de setter non plus.** `Pattern` et `Creation` reçoivent tout dans leur constructeur. Un vêtement commencé ne peut donc pas être incomplet, ni changer de tissu en route.

`CreationRepository` charge le modèle et le tissu dans la même requête, avec `addSelect('p', 'f')`. Sans ça, chaque vêtement de la liste pourrait demander des requêtes en plus : c'est le problème « N+1 », déjà vu avec les quêtes.

### La bobine de la soie est une donnée, pas un `if`

La soie demande une bobine de plus. On aurait pu écrire `if ('silk' === $fabric->getCode())` dans un service. À la place, chaque matière a un nombre, `extraSpools`, et le calcul est le même pour toutes :

```php
return $this->spools + $fabric->getExtraSpools();
```

Un nouveau tissu difficile à coudre s'ajoute donc avec une donnée, sans modifier le service. C'est le « O » de SOLID : ouvert aux ajouts, fermé aux modifications.

### Un refus du jeu ou une erreur de notre part ?

Commencer un vêtement peut échouer pour plusieurs raisons, qui ne veulent pas dire la même chose :

- `PatternLockedException`, `WorkbenchFullException` et `NotEnoughMaterialException` sont des refus normaux du jeu. Le contrôleur les traduit en 409 ;
- `MissingButtonColorException` est une demande incomplète : 422 ;
- `UnknownFabricException` veut dire que le tissu demandé n'existe pas : 404 ;
- `LogicException`, si le fil ou les boutons n'existent pas dans la table `material`, veut dire que l'installation est incomplète. Personne ne la rattrape : la réponse est une 500, et l'erreur se voit dans les journaux.

### Vérifier que le tissu est bien un tissu

Le fil, les tissus et les boutons sont dans la même table. Avec seulement l'`id`, on pourrait envoyer celui du fil et coudre un sac en bobines. `GarmentPlanner` cherche donc avec l'`id` **et** le type :

```php
$fabric = $this->em->getRepository(Material::class)->findOneBy([
    'id' => $request->fabricId,
    'type' => MaterialType::Fabric,
]) ?? throw new UnknownFabricException();
```

### On enregistre les notes, pas l'étape en cours

`Creation` garde une seule liste : les notes déjà obtenues. L'étape à faire s'en déduit. Avec deux notes, on en est à la troisième étape du modèle :

```php
return $this->pattern->getSteps()[count($this->scores)] ?? null;
```

Une colonne `current_step` en plus pourrait contredire les notes. Ici, c'est impossible. La qualité est calculée à partir des mêmes notes, seulement quand tout est fini.

### La qualité n'est pas une simple moyenne

Avec une moyenne, une bonne étape effaçait une catastrophe : une coupe à 40 et une piqûre à 98 donnaient 69, donc « Joli travail », avec un trou dans le tissu. `Creation::getQuality()` applique maintenant deux règles :

1. **L'étape la plus ratée pèse autant que la moyenne** de toutes les étapes ;
2. **un défaut visible plafonne la qualité** : 64 au plus avec un petit défaut, 49 au plus avec un gros.

| Notes | Moyenne | Qualité |
| --- | --- | --- |
| 100 et 80 | 90 | 85 |
| 100 et 69 | 85 | 64 |
| 98 et 40 | 69 | 49 |
| 100 et 0 | 50 | 25 |

Le titre et le dessin ne peuvent donc plus se contredire : à partir de « Joli travail », le vêtement n'a aucun défaut.

La règle est côté PHP, car la qualité décide du prix de vente. Comme elle est calculée, les vêtements déjà finis suivent la nouvelle règle, sans migration.

### Les niveaux de qualité sont une liste

`quality.ts` contient sept niveaux, du meilleur au moins bon : une note minimale, un titre, un commentaire et ce que dit la cliente en l'achetant. `getQualityLevel()` prend le premier dont la note est atteinte :

```ts
LEVELS.find(({ min }) => quality >= min)
```

Changer un texte ne touche donc qu'une ligne. Pour un seuil, il faut aussi changer celui de `GarmentPricer`, côté PHP. Dans `QualityEffect`, un `Record` donne le nombre d'étoiles ou de mouches de chaque niveau : si on ajoute un niveau en l'oubliant ici, TypeScript refuse de compiler.

**`QualityEffect` est écrit avant `GarmentIcon`.** En CSS, le sélecteur `+` vise seulement l'élément qui suit. C'est ce qui permet de faire pencher le vêtement selon le niveau, sans rien changer dans `GarmentIcon` :

```css
.quality-disaster + .garment-icon { transform: rotate(9deg); }
```

Les animations sont en CSS, et coupées avec `prefers-reduced-motion` pour les personnes qui n'en veulent pas.

### Les défauts se déduisent des notes

Une étape ratée laisse une trace sur le vêtement : un bord effiloché, une couture de travers, une brûlure. On aurait pu enregistrer ces défauts en base. Mais les notes les contiennent déjà : `getFlaws()` regarde celles qui sont trop basses.

| Note de l'étape | Trace |
| --- | --- |
| 70 ou plus | Aucune |
| De 50 à 69 | Petit défaut |
| Moins de 50 | Gros défaut |

Ce sont les seuils des commentaires de fin de partie, dans `StepGame`. « Très propre, bravo » veut donc toujours dire : aucune trace. Ils sont aussi dans `Creation`, pour calculer la qualité. Si on change un seuil, il faut le changer aux trois endroits.

**L'intérêt.** Les notes restent la seule source : un défaut ne peut pas les contredire. Il n'y a pas de migration, les vêtements déjà cousus ont leurs défauts eux aussi, et un seuil se change sans toucher à la base. L'API renvoie seulement une liste de plus, `scores`.

**Une note sous 50 veut toujours dire « grosse erreur ».** C'est `getScore()` qui le garantit, plus bas dans cette page. Un repassage sous 50 montre donc une brûlure parce qu'un pli a vraiment brûlé.

**La limite.** Les notes enregistrées avant cette règle ne changent pas : un ancien repassage très bas montre une brûlure, même si le fer était trop froid.

### La règle est dans l'entité, sans service

`completeStep()` n'a besoin que du vêtement lui-même : ni stock, ni sous, ni autre table. La règle est donc dans `Creation`, comme `spendCoins()` dans `User`. `CreationStarter`, lui, est un service parce qu'il relie la joueuse, ses outils, son stock et le vêtement.

Autre intérêt : `CreationTest` vérifie la règle sans base de données ni requête HTTP. C'est un vrai test unitaire, et il est très rapide.

### Le prix d'un vêtement suit sa qualité

`GarmentPricer` part de la valeur des matières, puis applique un taux selon la qualité :

| Qualité | Taux | Un gilet en coton, 38 sous de matières |
| --- | --- | --- |
| 90 et plus | 160 % | 61 sous |
| De 80 à 89 | 140 % | 53 sous |
| De 65 à 79 | 120 % | 46 sous |
| De 50 à 64 | 100 % | 38 sous |
| De 35 à 49 | 70 % | 27 sous |
| De 20 à 34 | 50 % | 19 sous |
| Moins de 20 | 30 % | 11 sous |

Sous 50, on vend donc **à perte**, et une seule grosse erreur suffit pour y tomber. Les paliers sont les mêmes que dans `quality.ts` : un « Joli travail » rapporte toujours, un « Bancal » jamais.

**Une table plutôt que des `if`.** Les taux sont dans une constante, du meilleur au moins bon. Le code prend le premier palier atteint : changer un prix ne touche qu'une ligne.

**Le mannequin ajoute 10 %** au prix, à la fin. Il suffit de le posséder, même rangé, comme les autres outils.

**Le prix est calculé par le serveur seul.** React l'affiche, mais ne l'envoie jamais : sinon, on pourrait demander mille sous pour un chouchou.

`GarmentPricer` n'utilise pas la base : il reçoit le vêtement et les outils possédés. `GarmentPricerTest` vérifie donc tous les paliers sans base de données.

### La valeur des matières est notée au début

`CreationStarter` additionne le prix des matières au moment où il les retire du stock, et l'enregistre dans `materialsValue`. C'est de l'histoire, comme le prix payé pour un outil : si le coton augmente demain, un vêtement déjà cousu garde sa valeur.

**C'est le prix normal, même avec le rouet.** `MaterialNeed::getValue()` dit ce que vaut la matière, pas ce qu'on l'a payée. Avec le rouet, le mérinos coûte moitié prix mais garde sa valeur : le gain est plus grand. C'est voulu, c'est l'avantage de cet outil. Pour la revente d'une matière seule, c'est l'inverse, car là on gagnerait sans rien coudre.

Les vêtements commencés avant cette règle ont reçu leur valeur dans la migration, avec les prix du jour.

### Les clientes viennent grâce au français

Sans limite, coudre à la chaîne rapporterait plus que réviser, et le jeu perdrait son but. Il faut donc une cliente pour vendre, et il en vient une **tous les 50 sous gagnés en français**, plus une première, curieuse, qui attend dès le début. Une tournée sans faute rapporte 170 sous, donc trois clientes. L'examen du jour, 180 sous, en fait venir trois ou quatre de plus. Chacune achète un seul vêtement.

**Quand tout est acheté**, il y a toujours une cliente : les sous ne servent plus à rien, alors on laisse coudre librement. La nuit, il n'y en a aucune.

**Pourquoi pas une limite par jour ?** Il suffirait d'attendre le lendemain, sans rien réviser. Ici, c'est le travail en français qui ouvre la vente.

**Le nombre est calculé, jamais stocké.** `Clientele` fait une soustraction : `totalEarned` divisé par 50, plus une, moins les vêtements vendus. Une colonne `clients` en plus pourrait se tromper si on oubliait de la changer après une quête ou une vente. Ici, c'est impossible. `totalEarned` convient bien, car il ne diminue jamais et les ventes ne l'augmentent pas : vendre ne fait pas venir de cliente.

### Un vêtement vendu n'est pas supprimé

`Creation::sell()` remplit `soldAt` et `soldPrice`. La ligne reste en base, et `findUnsoldByUser()` ne la montre plus. On en a besoin pour compter les clientes déjà servies, et on pourra afficher un jour l'histoire des ventes.

**Contre la double vente**, `CreationSeller` verrouille la joueuse, **puis** relit le vêtement avec `refresh()`. Sans cette relecture, la deuxième requête garderait en mémoire un vêtement pas encore vendu, chargé avant le verrou, et le paierait une deuxième fois. `Creation::sell()` refuse ensuite un vêtement déjà vendu ou pas fini : l'entité protège sa propre règle.

### Abandonner un vêtement perd ses matières

Le tissu est coupé et le fil est cousu : on ne les récupère pas. `CreationAbandoner` supprime donc seulement le vêtement, et l'établi retrouve une place. Rendre les matières aurait permis de recommencer un mini-jeu raté sans rien payer, et la note n'aurait plus rien voulu dire. Le bouton annonce la perte, en sous, avant de demander une confirmation. Un vêtement fini ne s'abandonne pas (409) : il se vend.

### Chaque vêtement a son rangement

Une robe va sur un cintre, un chouchou sur une patère, un coussin sur l'étagère. `workshop/storage.ts` est un simple tableau : pour chaque modèle, son rangement et la ligne de son dessin qui le touche. Pour le chouchou, c'est le haut du trou, donc la patère passe vraiment dedans. Ajouter un modèle demande une ligne, sans toucher au composant.

**Rien ne reste dehors.** `getSpot()` écarte les vêtements normalement tant qu'il y a de la place, puis les serre, comme sur une vraie tringle. Avant, le cinquième vêtement fini disparaissait derrière un « + 1 ». Sur l'établi, il y a un tapis de coupe par vêtement qu'on peut garder en cours : un seul au début, cinq avec l'étagère à tissus et le panier à bobines.

### Pourquoi React envoie le nom de l'étape

Le serveur connaît déjà l'étape en cours, donc la note seule pourrait suffire. Mais imagine un double envoi de la coupe : la deuxième requête compterait comme note de la piqûre. En envoyant `cutting`, la deuxième est refusée avec une 409.

### 404 plutôt que 403 pour le vêtement d'une autre

Une 403 dirait « ce vêtement existe, mais il n'est pas à toi ». C'est déjà une information. Avec une 404, on ne peut pas deviner quels numéros existent. C'est la même protection contre l'IDOR que pour les objets.

### Une liste d'enums dans une seule colonne

Un modèle a plusieurs étapes, dans un ordre précis. Une table à part demanderait une jointure et une colonne pour l'ordre. Ici, la liste est courte, ne change pas et n'est jamais cherchée par étape : une colonne JSON suffit.

```php
#[ORM\Column(type: Types::JSON, enumType: SewingStep::class)]
private array $steps,
```

Avec `enumType`, Doctrine transforme chaque texte de la liste en `SewingStep`. En base, on lit `["cutting", "stitching"]` ; en PHP, on manipule des enums.

### Comparer deux champs dans la validation

La deuxième couleur doit être différente de la première. Cette règle concerne deux champs de la même requête :

```php
#[Assert\NotIdenticalTo(propertyPath: 'color', message: 'Choisis une deuxième couleur différente.')]
public ?Color $accentColor = null,
```

`propertyPath` dit à Symfony avec quel autre champ comparer. C'est la règle `different:color` de Laravel.

### Le gain est calculé, sauf dans l'historique

Le gain d'une quête vaut `minutes × difficulté`. Il est calculé dans `Activity::getReward()`, donc il ne peut pas être en désaccord avec la durée ou la difficulté.

`QuestCompletion`, lui, **enregistre** le gain, `UserItem` le prix payé, et `Creation` le prix de vente. C'est de l'histoire : si une activité rapporte plus demain, ce qui a été gagné hier ne doit pas changer.

### La place disponible est calculée, pas stockée

Une joueuse doit toujours pouvoir coudre au moins un vêtement, même sans rangement. La place de départ est donc ce que demande le vêtement le plus gourmand. Les rangements donnent ensuite de quoi garder plusieurs couleurs :

| | Sans rangement | Avec le rangement | Rangement |
| --- | --- | --- | --- |
| Tissu | 2 coupons | 30 coupons | Étagère à tissus |
| Fil | 4 bobines | 60 bobines | Panier à bobines |
| Boutons | 5 boutons | 50 boutons | Bocal à boutons |

Pourquoi 2 coupons ? Un coupon n'a qu'une couleur. Avec un seul, un sac bicolore serait impossible sans l'étagère.

`MaterialType::getCapacityWith()` calcule la place à partir des outils de la joueuse. On aurait pu l'enregistrer dans `User`, mais il faudrait penser à la changer à chaque achat d'étagère, de panier ou de bocal. Et pour agrandir l'étagère, il faudrait corriger toute la base. Ici, on change un nombre : c'est ce qu'on a fait pour passer de 10 à 30 coupons.

L'API envoie le résultat dans `capacities`. React l'affiche, mais ne connaît pas la règle.

**Le stock peut dépasser la place**, par exemple après `refill-stock.sh`. On ne supprime rien : l'achat est seulement bloqué. Vendre, jeter et coudre marchent toujours, et font redescendre le stock.

### Revendre rapporte toujours moins

Une matière se revend à la moitié de son prix, arrondie vers le bas. Sans cette perte, la réserve serait une banque : on achèterait et on revendrait sans jamais rien risquer.

**La moitié de quel prix ?** Celui que la joueuse paierait maintenant, donc avec ses outils. Avec le rouet, le mérinos coûte 27 sous au lieu de 55. Si on calculait sur le prix normal, elle l'achèterait 27 et le revendrait 27 : aucune perte. `getResalePriceWith()` part donc de `getPriceWith()`.

Vendre et jeter sont deux routes, et non une route avec une option : ce sont deux gestes différents, et leur nom dit lequel. Jeter demande une confirmation à l'écran, car on n'y gagne rien.

`MaterialStock::take()` a été sorti de `CreationStarter` à cette occasion. Coudre, vendre et jeter retirent du stock de la même façon, avec le même code.

### Le stock a sa propre table

`UserItem` et `UserMaterial` se ressemblent, mais ne disent pas la même chose :

- un **outil** s'achète une fois : on l'a, ou pas ;
- une **matière** a une couleur et une quantité, qui monte à l'achat et baisse avec la couture.

Dans une seule table, un outil aurait une couleur et une quantité vides. La contrainte unique serait différente aussi : joueuse + outil d'un côté, joueuse + matière + couleur de l'autre.

### Une seule table pour les outils, les décorations et les papiers peints

Un outil et une décoration s'achètent de la même façon : une fois, à un prix fixe, puis on les pose ou on les range. Ils partagent donc la table `item`, avec une colonne `category`. `ItemPurchaser` n'a pas changé d'une ligne pour vendre des décorations, puis des papiers peints.

C'est l'inverse du choix fait pour les matières, qui ont une couleur et une quantité. La question est la même : est-ce que ça se comporte pareil ?

### Un papier peint s'achète avant de se poser

Trois papiers peints sont gratuits, cinq s'achètent. Un papier payant est un `Item` de catégorie `wallpaper`, dont le `code` est aussi la valeur de l'enum `Wallpaper` : `night` dans les deux. C'est ce lien qui permet de vérifier l'achat.

L'atelier ne montre que les papiers qu'on peut poser. Mais cacher un bouton ne protège rien : on peut envoyer la requête à la main. `WallpaperChanger` vérifie donc aussi, et refuse avec une 409.

Celui qui est au mur reste enregistré dans `User`, car il n'y en a qu'un à la fois. `placed` ne sert pas pour eux.

Ils étaient tous gratuits au début. La migration offre donc à chaque joueuse celui qu'elle avait déjà au mur, à zéro sou.

### Posé ou rangé : `place()` et `store()`

`UserItem` n'a pas de `setPlaced(true)`. Il a deux méthodes qui disent ce qui se passe dans le jeu, comme `spendCoins()` pour `User`. Ranger un objet ne le supprime pas : il reste acheté, et un outil rangé garde son effet.

`UserItemController` n'a pas de service. Il n'y a ni calcul, ni argent, ni verrou : un service ne ferait que répéter le contrôleur. `WorkshopController` non plus n'en avait pas, jusqu'à l'arrivée d'une vraie règle : un papier peint doit être acheté. Elle a maintenant sa classe, `WallpaperChanger`.

Les deux routes sont en `PATCH`, le verbe HTTP pour modifier **une partie** de quelque chose. `PUT` remplacerait l'objet entier : il faudrait tout renvoyer, même la date et le prix payé.

L'achat, lui, garde son verrou : il lit un solde, décide, puis écrit. Ici, on écrit simplement une valeur. Si deux clics arrivent ensemble, le dernier gagne, et ce n'est pas grave.

### On ne touche qu'à ses propres objets

L'adresse contient l'`id` d'un objet, et n'importe qui peut changer un `id` dans une requête. `UserItemController` ne cherche donc jamais par cet `id` seul, mais avec la joueuse du token :

```php
$userItem = $userItems->findOneBy(['user' => $user, 'item' => $item]);
```

Oublier `user` serait une faille connue : on pourrait modifier les données de quelqu'un d'autre. On l'appelle IDOR, pour « Insecure Direct Object Reference ». Avec Laravel, on écrirait `$request->user()->items()->findOrFail($id)`.

Pour aller plus loin : [Broken Access Control](https://owasp.org/Top10/A01_2021-Broken_Access_Control/), la première catégorie du Top 10 de l'OWASP en 2021.

### Un filtre dans l'adresse, avec `#[MapQueryParameter]`

`GET /api/items?category=decor` ne renvoie que les décorations. L'attribut lit ce paramètre et le transforme directement en `ItemCategory` :

```php
#[MapQueryParameter] ?ItemCategory $category = null,
```

Sans paramètre, `$category` vaut `null` et tous les objets sont renvoyés. Une valeur inconnue est refusée par Symfony avec une 404, sans code de notre part.

### Des valeurs par défaut pour les lignes déjà en base

La migration ajoute des colonnes obligatoires à des tables qui contiennent déjà des données. Chaque colonne a donc une valeur par défaut : `category` vaut `tool`, `placed` vaut vrai, `wallpaper` vaut `cream`. Les outils déjà achetés sont ainsi posés dans l'atelier, et aucun compte n'est perdu.

### Transaction, verrou et contrainte unique

Le risque : deux clics presque en même temps. Les deux requêtes vérifient que la quête n'est pas terminée, les deux disent « non », et la joueuse est payée deux fois. Trois protections se complètent :

1. **La transaction** (`wrapInTransaction`) : tout est enregistré, ou rien. Impossible d'avoir les sous sans la quête terminée.
2. **Le verrou** (`PESSIMISTIC_WRITE`) : la deuxième requête attend que la première ait fini. Il est posé **avant** la vérification, sinon il ne servirait à rien.
3. **La contrainte unique** en base : même si le code avait un bug, MySQL refuserait une deuxième ligne pour la même joueuse et la même quête.

Côté React, le bouton est désactivé pendant l'envoi. C'est du confort, pas une protection.

#### Le verrou en détail

Imagine une **cabine d'essayage**. Une personne entre et ferme la porte. La suivante attend dehors. Quand la première sort, la suivante entre et voit la cabine telle qu'elle est maintenant, pas telle qu'elle était avant d'attendre.

La cabine, c'est la ligne de la joueuse dans la table `user`. La porte, c'est cette ligne de `ItemPurchaser` :

```php
$this->em->refresh($user, LockMode::PESSIMISTIC_WRITE);
```

Doctrine envoie alors un `SELECT … FOR UPDATE` à MySQL. Tant que la transaction n'est pas finie, une autre requête qui veut verrouiller ou modifier cette ligne doit attendre. Les autres joueuses ne sont pas bloquées : chacune a sa ligne.

**Exemple.** Une joueuse a 500 sous. Dans deux onglets, elle achète presque en même temps les ciseaux (460) et la jauge (270).

Sans verrou, les deux requêtes lisent 500 :

| Requête A : ciseaux | Requête B : jauge | Solde en base |
| --- | --- | --- |
| Lit 500 | Lit 500 | 500 |
| 460 ≤ 500 : d'accord | 270 ≤ 500 : d'accord | 500 |
| Écrit 40 | | 40 |
| | Écrit 230 | 230 |

Elle a 730 sous d'outils, et il lui en reste 230. L'achat de A a été oublié par B : c'est une « mise à jour perdue ».

Avec le verrou, B attend :

| Requête A : ciseaux | Requête B : jauge | Solde en base |
| --- | --- | --- |
| Verrouille, lit 500 | Attend | 500 |
| Écrit 40, termine | Attend | 40 |
| | Verrouille, lit 40 | 40 |
| | 270 > 40 : refusé, réponse 409 | 40 |

**Pourquoi `refresh` ?** Symfony a déjà chargé la joueuse pour vérifier son token, donc avant le verrou. Le solde en mémoire peut être ancien. `refresh` pose le verrou **et** relit la ligne. Verrouiller sans relire laisserait B décider avec ses 500 sous du début.

**Pourquoi en premier ?** Une vérification faite avant le verrou peut devenir fausse pendant l'attente. On ferme la porte, puis on regarde.

**La place aussi est vérifiée après le verrou.** Il reste une place, et deux achats d'une bobine arrivent ensemble. Si on comptait avant le verrou, les deux verraient une place libre, et la joueuse aurait une bobine de trop. `MaterialPurchaser` verrouille donc la joueuse, **puis** compte. La contrainte unique n'aiderait pas : elle ne sait pas compter.

**Quand le verrou s'ouvre-t-il ?** À la fin de la transaction, que l'achat réussisse ou qu'une exception annule tout. C'est pour ça que la transaction doit rester courte.

**Et la contrainte unique ?** Elle protège d'autre chose. Elle empêche d'avoir deux fois **le même** outil, mais ne dit rien sur deux outils différents : dans l'exemple, elle n'aurait rien vu. Le verrou protège le solde ; la contrainte est le dernier filet contre les doublons, même si un autre code oubliait le verrou.

On dit « pessimiste » parce qu'on suppose que le conflit va arriver, et qu'on bloque d'avance. Avec Laravel, l'équivalent est `lockForUpdate()`, dans un `DB::transaction()`.

Pour aller plus loin : [Locking Reads](https://dev.mysql.com/doc/refman/8.4/en/innodb-locking-reads.html) (MySQL) et [Transactions and Concurrency](https://www.doctrine-project.org/projects/doctrine-orm/en/current/reference/transactions-and-concurrency.html) (Doctrine).

### `Enrollment` plutôt qu'un simple ManyToMany

Un ManyToMany relie une joueuse et un parcours, sans rien de plus. Or l'inscription a ses propres données : `totalEarned`. Elle mérite donc son entité. C'est comme une table pivot Laravel qui aurait son propre modèle.

### On ne modifie jamais une ancienne migration

Une migration déjà exécutée ne sera pas rejouée. La modifier créerait des bases différentes selon les machines. Pour corriger, on en ajoute une nouvelle.

### `onCoinsChange` passé en paramètre

`useQuests` doit prévenir le menu que le solde a changé. Il pourrait appeler `useAuth()`, mais il dépendrait alors de l'authentification. Avec un paramètre, il dit seulement « voici le nouveau solde », et `VillagePage` décide quoi en faire : elle lui donne `updateCoins`. `useShop`, `useWorkshop`, `useMaterials` et `useSewing` font pareil.

### `authFetch` est partagé, les hooks restent séparés

Les appels des quêtes et de la mercerie ajoutaient tous le même en-tête `Authorization`. `authFetch` l'écrit une seule fois. Si la façon d'envoyer le token change, on corrige un seul fichier. Quand l'achat de fil a eu besoin d'envoyer du JSON, il a suffi d'ajouter un paramètre facultatif, `body`. `fetchMe` ne l'utilise pas : elle reçoit le token en paramètre, car elle sert aussi à vérifier un token qui vient d'arriver.

`useQuests`, `useShop` et `useMaterials` se ressemblent aussi, mais on ne les a pas fusionnés. Ils ont la même **forme**, pas la même **raison de changer** : un outil devient « acheté », une matière a une couleur et une quantité, une quête aura un mini-jeu. Un hook commun aurait besoin d'options pour chaque cas, et serait plus dur à lire que trois hooks simples.

La question à se poser : « si je change l'un, dois-je toujours changer l'autre ? » Oui pour le token, non pour les hooks.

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

`MaterialAisle` suit la même idée. Il ne retient que trois choix : la matière, la couleur et la quantité voulue. La place restante, le prix et ce qui bloque l'achat sont calculés à chaque affichage :

```tsx
const room = capacity - stored
const quantity = Math.max(1, Math.min(wanted, room))
const price = material.price * quantity
const obstacle = getObstacle(material, room, price - coins)
```

`getObstacle` est une fonction pure : elle renvoie le texte du premier problème trouvé, ou `null`. Ce résultat sert deux fois, pour désactiver le bouton et pour écrire son texte. Le bouton ne peut donc pas être bloqué sans dire pourquoi.

Ces vérifications sont du confort. Le serveur refait les siennes, et c'est lui qui décide.

### Des composants à responsabilité unique

`ColorPicker` montre des couleurs, `QuantityPicker` change un nombre, `MaterialIcon` dessine une matière. Aucun ne connaît l'API ni les sous. `MaterialAisle` les relie.

L'intérêt : chaque fichier se lit en une minute, et on peut les réutiliser. L'onglet « Couture » reprend ainsi `ColorPicker` et `Tabs`, et la réserve reprend `QuantityPicker` et `MaterialIcon`. C'est le « S » de SOLID, côté React.

La couture avait besoin d'une chose en plus : griser les couleurs qui manquent. `ColorPicker` a donc reçu un paramètre facultatif, `needed`, qui vaut 0 par défaut. La mercerie ne le donne pas, et ses couleurs restent vives : on y vient justement pour les acheter.

### Une même règle pour le bouton et pour la grille

Un modèle est grisé quand on ne peut pas le commencer. Le bouton « Commencer » pose la même question. Écrire la règle deux fois risquerait de montrer un modèle en couleur avec un bouton bloqué.

`getNeeds` et `getObstacle`, dans `needs.ts`, sont des fonctions pures. `SewingPanel` les utilise pour le modèle choisi, et en fait une fonction pour tous les autres :

```tsx
const findObstacle = (candidate: Pattern) =>
  getObstacle(garment, candidate, getNeeds(garment, candidate, supplies))
```

`supplies` regroupe le tissu, le fil et les boutons : une matière de plus n'ajoute donc pas de paramètre.

`PatternPicker` reçoit cette fonction en paramètre. Il ne connaît ni le stock ni les bobines : il demande « qu'est-ce qui bloque ce modèle ? », et grise s'il y a une réponse.

Un modèle grisé reste cliquable, pour voir ce qu'il demande. Et comme toujours, c'est le serveur qui décide vraiment.

### L'onglet affiché est calculé, sans `useEffect`

L'onglet « Boutons » n'existe que pour les modèles qui en ont. Que faire si la joueuse est sur cet onglet, puis choisit une écharpe ? On pourrait surveiller le modèle avec un `useEffect` et changer d'onglet. Mais React afficherait d'abord un onglet qui n'existe plus, puis corrigerait.

`SewingPanel` calcule plutôt l'onglet pendant l'affichage :

```tsx
const part = parts.some(({ id }) => id === selectedPart) ? selectedPart : 'color'
```

Si l'onglet choisi n'existe pas pour ce modèle, c'est « Tissu » qui s'affiche. Et si elle revient au gilet, elle retrouve l'onglet « Boutons ».

Pour aller plus loin : [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect).

### Le stock est relu, pas recalculé

Après « Commencer » ou « Acheter ce qu'il manque », React pourrait soustraire lui-même le tissu, le fil et les boutons. Mais il referait alors le travail du serveur, avec le risque de se tromper. `useSewing` redemande donc le stock au serveur. Cela coûte une requête de plus, et l'écran montre ce qui est vraiment en base.

Si cette deuxième requête échoue, l'action a quand même réussi : le message le dit, au lieu d'annoncer un échec.

**Deux fonctions, deux rôles.** `run()` bloque les boutons, essaie l'action et affiche l'erreur, comme dans `useWorkshop`. `refreshStock()` relit le stock, avec son propre message. Avant, `run()` faisait les deux. Mais vendre un vêtement ne change pas le stock de matières : `sell()` utilise donc `run()` seul, sans requête inutile.

**L'établi est un seul état.** `workbench` regroupe la place, les clientes et les vêtements, comme dans la réponse de l'API. Une vente change deux de ces valeurs : elles changent ensemble, en une fois.

### Une vente définitive demande une confirmation

`SaleOffer` remplace « Vendre » par « Oui, vendre » et « Garder », et ne prévient son parent qu'après le « oui ». Il retient lui-même s'il attend une réponse : personne d'autre n'en a besoin. Le gain ou la perte est écrit avant le clic, pour qu'une vente à perte ne soit jamais une surprise.

### Le rayon se recharge à chaque ouverture

`ShopPage` n'affiche `MaterialAisle` que si le rayon « Fils et tissus » est ouvert. Quand on change de rayon, React retire le composant ; quand on revient, il en crée un nouveau, et `useMaterials` recharge les données.

C'est utile : si la joueuse vient d'acheter l'étagère, la nouvelle place et la soie débloquée arrivent toutes seules. L'inconvénient est une requête de plus à chaque ouverture, et le choix de couleur est oublié. C'est acceptable ici.

### Un type tiré de la liste, avec `as const`

Dans `colors.ts`, on n'écrit les codes qu'une fois :

```ts
export const COLORS = [
  { code: 'white', name: 'Blanc', hex: '#f3f1ee' },
  // …
] as const

export type ColorCode = (typeof COLORS)[number]['code']
```

Sans `as const`, TypeScript retiendrait seulement que `code` est un texte. Avec, il retient les valeurs exactes. `ColorCode` devient donc `'white' | 'cream' | …`, et une faute de frappe est signalée dans l'éditeur. Si on ajoute une couleur à la liste, le type suit tout seul.

Dans le vrai fichier, on passe par un type `Color`, mais le résultat est le même.

Pour aller plus loin : [Literal Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-types).

### Une seule image pour toutes les couleurs

Avec quatorze couleurs, une bobine, quatre tissus et un dessin de boutons, il faudrait 84 images. On en a douze : pour chaque matière, un dessin et un **masque**.

Le masque est la silhouette de la partie à colorer. `MaterialIcon` superpose deux couches :

1. un rectangle de la couleur choisie, découpé par `mask-image` : seule la partie couverte par la silhouette reste visible ;
2. par-dessus, le dessin avec ses contours.

Une nouvelle couleur ne demande donc aucune nouvelle image.

Chaque tissu a sa forme et sa texture : trame et franges pour le lin, mailles pour le mérinos, reflets pour la soie. `MaterialIcon` pose deux classes CSS, une pour le type et une pour le code de la matière. Le CSS du type donne le dessin par défaut, le tissu plié (c'est celui du coton) ; celui du code le remplace. Un nouveau tissu sans dessin aura donc quand même une image.

Pour aller plus loin : [mask-image](https://developer.mozilla.org/en-US/docs/Web/CSS/mask-image).

### L'étagère est dessinée en SVG

L'étagère de l'atelier montre les vrais tissus de la joueuse. Une image est donc impossible : il y a trop de combinaisons. `shelf-empty.png` donne le meuble vide, et `ShelfStock` pose les coupons par-dessus.

Pourquoi un SVG, et pas les masques ? Trente petits coupons demanderaient soixante couches CSS. En SVG, un coupon est une liste de rectangles, écrite dans `FABRICS` : plié pour le coton, à carreaux pour le lin, en pelote pour le mérinos, brillant pour la soie. Le SVG a les mêmes dimensions que l'image, donc on y compte en pixels du dessin.

`listCoupons()` et `getPlace()` sont des fonctions pures, dans `shelf.ts` : on teste le rangement sans rien afficher. Quand le stock dépasse trente, l'étagère montre un échantillon régulier, pour que chaque tissu ait une chance d'être vu.

### Le jeu vit en dehors de l'état de React

Un mini-jeu change environ 60 fois par seconde. Si la position des ciseaux et chaque point de la coupe étaient dans un `useState`, React recalculerait l'écran à chaque mouvement de souris.

`CuttingGame` est donc une classe normale, qui garde ses propres données et se dessine dans un `<canvas>`. React ne retient que ce qu'il affiche lui-même : le pourcentage et les secondes. Ces deux nombres changent peu, et React ne redessine rien quand on lui redonne la même valeur.

### Une boucle qui suit l'écran, avec `requestAnimationFrame`

`requestAnimationFrame` demande au navigateur d'appeler une fonction juste avant la prochaine image. À la fin, la fonction se redemande elle-même : c'est la boucle du jeu.

Tous les écrans n'ont pas la même vitesse : 60 images par seconde, ou 120. Le jeu ne compte donc pas les images, il reçoit le **temps écoulé** depuis la dernière. Dix secondes durent dix secondes partout.

Ce temps est limité à 0,05 seconde par image. Si la joueuse change d'onglet, le navigateur arrête la boucle. Sans cette limite, tout le temps passé ailleurs serait compté d'un coup au retour.

Quand le composant disparaît, `cancelAnimationFrame` arrête la boucle. Sinon, elle continuerait dans le vide.

Pour aller plus loin : [requestAnimationFrame](https://developer.mozilla.org/fr/docs/Web/API/Window/requestAnimationFrame).

### `useEffectEvent`, pour ne pas relancer la boucle

La boucle est dans un `useEffect`, et elle appelle `onFinish` à la fin. Or `StepGame` recrée cette fonction à chaque affichage. Si elle était dans les dépendances de l'effet, la boucle s'arrêterait et repartirait sans raison.

`useEffectEvent` donne une fonction qui appelle toujours la dernière version de `onFinish`, sans être une dépendance. L'effet ne dépend plus que de ce qui compte : le jeu, et s'il tourne.

Pour aller plus loin : [useEffectEvent](https://react.dev/reference/react/useEffectEvent).

### Repartir de zéro avec `key`

`SewingGamePage` écrit `<StepGame key={step} … />`. Quand l'étape change, la `key` change, et React crée un composant tout neuf : la note et les messages de l'étape d'avant disparaissent. Sans `key`, il faudrait remettre chaque `useState` à zéro à la main.

### Comment la note de la coupe est calculée

Le trait est une suite de points, espacés de deux pixels. À chaque mouvement, les ciseaux avancent jusqu'au point le plus proche, et chaque point rapporte de 0 à 1 selon la distance.

Au début, couper n'importe où donnait quand même 15 % : les petits bouts proches du trait rapportaient, et tout le reste était gratuit. Ce qui est coupé loin du trait est donc maintenant retiré :

```ts
getScore(Math.max(0, this.precision - this.wasted) / this.lastIndex, this.hasBigMistake)
```

**L'écart est mesuré en longueur, pas en nombre de mouvements.** Une souris lente envoie beaucoup plus de positions qu'une souris rapide pour le même chemin. Les compter punirait la lenteur.

Le vêtement, le tissu et les ciseaux de tailleur changent la difficulté, comme dans tous les jeux.

### La piqûre : c'est le tissu qui bouge

Sur une vraie machine, l'aiguille reste en place et le tissu avance. Le jeu fait pareil. `StitchingGame` ne retient que deux nombres :

- `sewn`, la longueur déjà cousue ;
- `offset`, le décalage du tissu vers la gauche ou la droite.

La distance entre l'aiguille et la ligne se calcule à partir des deux. À chaque image, le chemin parcouru rapporte plus ou moins de points selon cette distance.

**Les flèches dirigent l'aiguille, pas le tissu.** Au début, la flèche droite poussait le tissu à droite, et la couture partait donc à gauche : c'était juste, mais perturbant. Maintenant, la flèche droite fait partir la couture à droite. Dans le code, le tissu glisse de l'autre côté, d'où les signes inversés dans `DIRECTIONS`.

### La forme d'une ligne est une donnée

Chaque vêtement a sa ligne : sa durée, sa vitesse, des courbes ou des angles, et une liste d'écarts par lesquels passer.

```ts
scrunchie: { seconds: 11, speed: 34, isAngular: false, stops: [0, 0, 32, 10, -28, -30, 0] },
```

Pour changer une ligne ou en ajouter une, on modifie cette liste, pas le calcul. Les deux zéros du début donnent un départ tout droit.

Entre deux points, `getSeam()` trace un segment si la ligne a des angles, ou une **courbe de Catmull-Rom** sinon. C'est une formule qui passe par chaque point sans faire de coin. Elle regarde aussi le point d'avant et celui d'après, pour savoir dans quelle direction arriver et repartir.

La durée est écrite en secondes, et la longueur s'en déduit. La vitesse change ensuite avec le tissu et la machine à coudre. En soie, la ligne la plus courte dure encore près de 9 secondes, le minimum voulu.

Une fois sur deux, la ligne est retournée comme dans un miroir. La joueuse ne peut pas l'apprendre par cœur, et la difficulté reste la même.

### Le tricot : quatre gestes par maille

La première version était un jeu de rythme : des mailles défilaient, et il fallait appuyer à gauche ou à droite. Ça marchait, mais ça ne faisait pas penser à du tricot. Le jeu suit maintenant le vrai geste, avec deux aiguilles :

1. **piquer** dans la maille ;
2. **enrouler** le fil ;
3. **tirer** la boucle ;
4. **lâcher** la maille, qui passe sur l'aiguille droite.

**Les gestes sont des données.** `gesture.ts` donne, pour chaque sorte de maille, quatre ronds à traverser et la flèche qui fait la même chose au clavier. Une maille endroit enroule le fil par-dessus, une maille envers par-dessous : les ronds changent de place, mais `KnittingGame` ne fait aucune différence entre les deux. `chart.ts` donne la grille, c'est-à-dire l'ordre des mailles.

**On vérifie le chemin, pas seulement l'arrivée.** Une souris rapide envoie des positions très écartées, et pourrait sauter par-dessus un rond. `moveTo()` découpe donc le chemin en pas de 3 pixels. À côté du rond, on garde le meilleur passage : le geste compte, mais il vaut moins.

**Une maille lâchée n'est pas perdue tout de suite.** Si on lâche au milieu, ou si on tarde trop, elle file vers le bas, comme en vrai. On a un peu plus d'une seconde et demie pour l'attraper, un peu plus ou un peu moins selon le tissu et l'outil. Rattrapée, elle vaut la moitié des points. Perdue, elle vaut 0.

**Pas besoin de retenir la maille en cours.** `results` contient la note de chaque maille déjà passée. S'il y a trois notes, la prochaine maille est la numéro 3, puisqu'on compte à partir de 0. Un compteur à part pourrait se décaler de la liste ; ici, c'est impossible.

**Une touche gardée enfoncée ne compte qu'une fois.** Le clavier renvoie alors `keyDown` en boucle. Le jeu retient les touches appuyées dans `heldKeys` et ignore les répétitions, sinon chacune compterait comme un geste raté.

### Le tissage : un jeu de rythme

Un tissu, c'est un fil qui passe entre d'autres fils. À chaque rang, **la pédale** lève un fil sur deux, **la navette** traverse, et **le peigne** tasse. Sur un vrai métier, ces gestes finissent par faire un rythme. Le jeu en fait une chanson : un rang est une mesure, et chaque geste joue une note.

**La mélodie manque exprès.** L'accompagnement joue la basse, les accords et un petit tic. Les notes de la mélodie sont celles des gestes : si la joueuse tape juste, l'air est complet. Un raté fait un petit bruit sourd, sans arrêter la musique.

Le travail est coupé en deux :

- `writeSong()`, dans `song.ts`, transforme le carton en musique. Elle donne `cues`, les gestes attendus avec leur heure et leur note, et `backing`, l'accompagnement. C'est une [fonction pure](#fonction-pure) ;
- `WeavingGame` compare ce que fait la joueuse à `cues`. À chaque geste, il cherche le plus proche qui n'a pas encore de réponse.

**Toujours juste, même avec un motif tiré au sort.** Les notes viennent de l'accord de la mesure : la première note pour la pédale gauche, la troisième pour la droite, et l'accord qui monte pour le peigne. Aucune combinaison ne peut sonner faux.

**Trois règles évitent de tricher :**

- sans la bonne pédale, les fils ne s'ouvrent pas, donc le rang est perdu ;
- un geste au milieu de nulle part coûte la moitié d'un geste réussi : taper partout ne sert à rien ;
- pendant le décompte, on peut taper pour prendre le rythme, sans rien perdre.

**On peut jouer sans le son.** Les gestes descendent vers une ligne, dans le même ordre que les commandes. Chacun a sa couleur **et** son dessin.

### Un jeu de rythme suit l'horloge du son

**Le problème.** Les autres jeux avancent du temps écoulé entre deux images. Si l'ordinateur ralentit, le jeu ralentit aussi, et personne ne le voit. Une musique, elle, continue. Au bout de trente secondes, les gestes et l'air seraient décalés.

**La solution.** Un jeu peut avoir `music`, un accompagnement. `MiniGameCanvas` le lance, puis avance le jeu de ce qu'on a **entendu**, avec `currentTime`, l'[horloge de la Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/currentTime). Il retire aussi le retard annoncé des enceintes, [`outputLatency`](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/outputLatency). Sans musique ou sans son, il reprend l'horloge des images.

`WeavingGame` n'en sait rien : il reçoit toujours `update(seconds)`. Et il ne joue pas le son lui-même : on lui donne `playNotes`. C'est l'inversion des dépendances, le « D » de SOLID. Dans les tests, `playNotes` est une fausse fonction, et un robot joue toute une partie en quelques millisecondes.

Quand l'onglet est caché, le son se met en pause, et son horloge aussi. La partie attend donc toute seule.

### Strategy, encore : un rythme par tissu

**Le problème.** Il faut sentir la différence entre un coton et une soie, sans remplir `WeavingGame` de `if (tissu === 'silk')`.

**L'intérêt.** C'est l'idée du pattern **Strategy** : ce qui varie est rangé à part, derrière la même forme. Le jeu s'en sert sans savoir de quel tissu il s'agit.

**Comment ça marche ici.** Pas besoin de classes, ni même de fonctions : dans `fabrics.ts`, chaque tissu est un objet `Feel`. `beats` donne les coups de peigne après chaque pédale, en croches. `swing` retarde une croche sur deux.

| Tissu | Son rythme |
| --- | --- |
| Coton | Tout tombe sur les temps |
| Lin | Des coups secs et serrés |
| Mérinos | Une croche sur deux traîne, comme en jazz |
| Soie | Presque tout tombe entre les temps |

Dans tous les tissus, la pédale gauche et la droite ont chacune leur rythme. Pour un nouveau tissu, on ajoute une ligne. Un tissu inconnu se comporte comme le coton.

### De la musique sans aucun fichier audio

**Le problème.** Quinze airs en MP3 pèseraient plusieurs mégaoctets, et il faudrait vérifier les droits de chacun.

**La solution.** Le navigateur fabrique le son avec la [Web Audio API](https://developer.mozilla.org/fr/docs/Web/API/Web_Audio_API). Les airs sont composés pour le jeu, et écrits comme du texte :

```ts
chords: ['C', 'Am'],
melody: ['E5 - G5 - E5 - D5 C5', 'C5 - E5 - A4 - - .'],
```

Un mot par croche : une note, `-` pour la tenir, `.` pour se taire. Un test vérifie que chaque mesure est complète et que les temps forts vont avec l'accord.

**Chaque lieu a ses instruments.** Au début, tous les airs avaient la même boîte à musique, la même basse et les mêmes accords. Même avec des mélodies différentes, on croyait entendre le même morceau. Maintenant, un air choisit son instrument principal (`lead`) et son accompagnement (`parts`) :

```ts
{ instrument: 'bass', octave: 2, volume: 0.36, bars: ['1 - - - 3 - - -'] }
```

Dans `bars`, `1` joue la première note de l'accord, `3` la troisième, et `x` tout l'accord. L'accompagnement ne cite aucune note : `writeScore()` les prend dans l'accord de la mesure. Changer un accord change donc toute la mesure, sans rien réécrire.

**Un instrument est une ligne de données.** Une flûte et un accordéon jouent la même note, mais pas avec les mêmes [harmoniques](https://fr.wikipedia.org/wiki/Harmonique_(musique)) : ce sont des sons plus aigus, mélangés au premier. Dans `instruments.ts`, `harmonics` donne ce dosage, `attack` le temps que met la note à arriver, et `sustain` ce qu'il en reste à la fin. Une corde pincée arrive d'un coup et s'éteint, une flûte prend son souffle. `SoundBox` ne connaît aucun instrument par son nom : pour en ajouter un, on ajoute une ligne.

**Un air de famille.** Les premières notes de l'air du village, « mi sol mi ré do », se cachent dans l'air de chaque lieu. Les musiques changent, mais on reste dans le même jeu.

**Façade.** Créer un oscillateur, régler son volume, le brancher, l'arrêter : cette API est bavarde. `SoundBox` la cache derrière quelques méthodes, comme `playTune()` ou `playEffect()`. C'est le pattern **Façade**, comme les façades de Laravel : une porte simple devant quelque chose de compliqué. Si on change de façon de faire du son, un seul fichier change.

**Le navigateur interdit le son avant un premier geste**, pour éviter les pages qui crient. `SoundProvider` crée donc la boîte au premier clic, et retient l'air demandé en attendant. La règle est décrite sur [MDN](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay).

**Pourquoi un Context ?** Le son doit survivre au changement de page, et beaucoup de composants s'en servent. C'est la même raison que pour `AuthContext`. Par défaut, il est muet : les tests des composants n'ont rien à préparer.

**L'écran titre a son air à lui.** `title` reprend le motif du village en plus lent : il commence presque seul, la basse puis la harpe arrivent, et il revient au calme avant de boucler. L'accueil, la connexion et l'inscription jouent le même air, sans coupure d'une page à l'autre.

**Le volume appartient à une joueuse, sur un appareil.** Il est gardé dans le `localStorage`, car on ne veut pas le même son sur son téléphone et sur son ordinateur. Mais la clé contient le numéro du compte : `volumes-3`. Avec une clé commune, baisser le son puis se déconnecter laissait l'accueil muet pour la personne suivante. Sans compte connecté, le jeu joue donc au volume normal, et chacune retrouve son réglage en se connectant. Le volume des voix de la radio et les brouillons d'essai suivent la même règle.

Pour connaître la joueuse, `SoundProvider` est rangé dans `AuthProvider`. Quand elle change, il change de réglages pendant l'affichage, sans passer par un `useEffect` : c'est ce que conseille la [documentation de React](https://fr.react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes).

### Des décors qui bougent un peu

`particles.ts` contient une fonction pure par particule : un instant entre, quelques pixels sortent. Rien n'est retenu d'une image à l'autre, donc il n'y a ni position à mettre à jour, ni particule à créer ou à détruire.

`Ambience` les dessine sur un seul canvas, douze fois par seconde. C'est voulu : plus fluide, ça ne ressemblerait plus à un vieux jeu, et l'ordinateur travaillerait pour rien. Avec `prefers-reduced-motion`, ou dans un onglet caché, rien n'est dessiné.

### La note : une seule règle pour les sept jeux

**Le problème.** Avec une moyenne, deux plis brûlés sur huit donnaient encore 70, sans aucune trace sur le vêtement. On a d'abord bloqué la note dès la première erreur, mais c'était trop dur : une seule maille perdue gâchait toute la partie.

**La règle.** Elle est dans `score.ts` :

- **les petites erreurs enlèvent des points**, mais la note ne descend pas sous 50 ;
- **une grosse erreur bloque la note à 49**.

Chaque jeu dit seulement s'il y a eu une grosse erreur, avec `hasBigMistake`, et `getScore()` fait le reste.

| Jeu | Grosse erreur |
| --- | --- |
| Tricot, tissage, boutons, broderie | Au moins 30 % du travail raté ou pas fait |
| Coupe | Un long écart d'une traite (44 pixels), ou 30 % de tissu gâché ou jamais coupé |
| Piqûre | Un long écart d'une traite (60 pixels), ou 30 % de la ligne cousue à côté |
| Repassage | Un seul pli vraiment brûlé |

`countMissed()` compte les gestes notés 0 et ceux qu'on n'a pas eu le temps de faire. `isBotched()` dit si on dépasse les 30 %.

**Un écart « d'une traite ».** Au début, tous les petits écarts s'additionnaient pendant la partie, et finissaient par compter comme un trou. `stray` mesure maintenant l'écart en cours, et repart de zéro dès qu'on revient près du trait.

**Pourquoi un seul endroit ?** Le seuil de 50 est aussi celui des gros défauts dessinés sur le vêtement et de la qualité. Si un seul jeu calculait sa note autrement, le dessin et la note se contrediraient. Et pour changer la sévérité, on modifie un nombre, pas sept jeux.

`StepGame` prévient avant la partie, puis explique la note à la fin : `GAMES` contient une phrase `bigMistake` pour chaque jeu.

### La difficulté : tissu × vêtement × outil

Au début, chaque jeu avait ses réglages pour l'outil. L'aide changeait d'un jeu à l'autre, et elle se sentait à peine. Tout est maintenant dans `getDifficulty()`, qui donne deux nombres :

- `tempo` multiplie la vitesse du jeu ;
- `margin` multiplie la zone où tous les points sont gagnés.

Chacun est un produit :

```ts
tempo: fabric.tempo * tool.tempo,
margin: BASE_MARGIN * fabric.margin * (GARMENT_MARGINS[garment.pattern] ?? 1) * tool.margin,
```

`BASE_MARGIN` vaut 1 : c'est la marge de tout le monde. Pour rendre tous les jeux plus doux ou plus durs, c'est le seul nombre à changer.

**Pourquoi multiplier ?** L'outil facilite la partie sans effacer la difficulté :

| Marge | Sans outil | Avec outil |
| --- | --- | --- |
| Bonnet en coton | 1,69 | 2,19 |
| Chemise en lin | 1,05 | 1,36 |
| Manteau en soie | 0,56 | 0,73 |

L'outil aide partout autant, mais un manteau en soie reste plus exigeant qu'un bonnet en coton.

**L'outil doit aider, pas jouer à notre place.** Il a été réglé plusieurs fois, en jouant. Il élargissait d'abord la marge de 80 %, puis de 50 %, et il ralentissait en plus le jeu de 20 %. Les deux aides se multiplient : avec le matériel, on faisait 100 à chaque partie. À l'inverse, avec 25 % de marge et 5 % de vitesse en moins sur des jeux plus serrés, c'était beaucoup trop dur. Le réglage retenu est entre les deux : 30 % de marge et 10 % de vitesse en moins.

**Des mains simulées pour choisir les nombres.** Trois joueuses (soigneuse, moyenne, pressée) ont joué 24 parties de chaque sorte dans six jeux. Avec l'outil et du lin, voici les notes moyennes, au tout premier réglage et maintenant :

| Avec l'outil, en lin | Soigneuse | Moyenne |
| --- | --- | --- |
| Boutons d'une chemise | 100 → 100 | 100 → 93 |
| Repassage d'une jupe | 100 → 100 | 100 → 98 |
| Tissage d'un coussin | 100 → 100 | 100 → 99 |
| Coupe d'une jupe | 100 → 100 | 100 → 98 |
| Tricot d'une écharpe | 100 → 100 | 100 → 98 |
| Piqûre d'une jupe | 87 → 91 | 77 → 80 |

La moyenne semble proche, mais la joueuse moyenne ne fait plus 100 à chaque fois : à la coupe, au tricot ou au tissage, c'est moins d'une partie sur deux. Une joueuse pressée tombe entre 72 et 94. La piqûre était déjà le jeu le plus exigeant : sa zone de départ a été élargie pour qu'elle ne devienne pas injuste. Ces mains sont un modèle, pas de vraies joueuses : elles servent à comparer deux réglages, pas à prédire une note. La broderie est un jeu de mémoire, elle n'est pas simulée : on y voit le motif moins longtemps.

**Le hasard ne doit pas cacher le tissu.** Au début, la vitesse de chaque pli pouvait changer de plus de 50 % au hasard. Un pli en lin pouvait donc être plus dur qu'un pli en soie. `RANDOM_TEMPOS` limite maintenant ce hasard à 5 %, et les tissus sont plus écartés. Le hasard change surtout la place et le motif.

**La difficulté s'affiche avant de jouer.** `getLevel()` transforme la vitesse et la marge en un niveau de 1 à 10. Il se sert du logarithme, car les réglages se multiplient : ainsi, l'outil enlève à peu près le même nombre de niveaux partout. `DifficultyMeter` montre ce niveau en dix cases, et en vert ce que l'outil enlève.

**L'ordre est protégé par des tests.** `difficulty.test.ts` essaie les douze vêtements dans les quatre tissus. Du coton à la soie, et du chouchou au manteau, le niveau ne doit jamais baisser. L'outil doit enlever au moins un niveau, et un tissu dur avec l'outil reste plus dur qu'un tissu facile sans outil. Si on change un réglage et que l'ordre se casse, le test échoue.

**Sur téléphone, on joue couché.** Un jeu de 320 sur 200 pixels est deux fois plus petit quand le téléphone est debout. Pendant la partie, `MiniGameCanvas` prend donc tout l'écran, avec le temps et un bouton « Réduire » sur le côté. Si le téléphone tourne son écran, il n'y a rien de spécial à faire. S'il reste debout, c'est le jeu qu'on couche, avec une rotation CSS d'un quart de tour. Le navigateur a bien une fonction pour forcer le paysage, [`screen.orientation.lock()`](https://developer.mozilla.org/fr/docs/Web/API/ScreenOrientation/lock), mais elle ne marche pas partout, et la rotation CSS, si. `getPoint()` remet le doigt au bon endroit : si la boîte du jeu est plus haute que large, c'est qu'il est couché. Le choix est gardé dans le navigateur par `useLandscape()`.

**Le rouet aide au tissage.** Le métier à tisser débloque le plaid et le coussin : toute personne qui tisse l'a déjà, donc son aide serait permanente et invisible. C'est le rouet qui joue le rôle de l'outil. La migration `Version20261224160500` change son texte à la mercerie, sans recharger les fixtures, qui effaceraient les comptes.

**La zone gagnante est dessinée à sa vraie taille.** Chaque jeu lit la même `tolerance` pour noter et pour dessiner : une bande claire à la coupe et à la piqûre, les ronds au tricot, le trou jaune aux boutons, la zone verte au repassage et au tissage. La différence avec un outil se voit donc avant même de jouer.

Chaque jeu garde ses propres nombres de départ, par exemple `TOLERANCE`, car trois pixels ne veulent pas dire la même chose partout.

### Les boutons : piquer au bon moment

L'aiguille va et vient au-dessus du bouton. Sa place se calcule à partir du chemin parcouru, avec un reste de division (`%`) : après un aller-retour, le calcul repart de zéro. Il n'y a ni sens à retenir, ni rebond à gérer au bord.

Comme au tricot, une liste suffit : `stitches`, les points déjà faits. Leur nombre donne le bouton et le trou en cours. Entre deux boutons, le tissu glisse pendant une demi-seconde et les appuis sont ignorés.

**La note suit ce qu'on voit.** Au début, piquer à côté pouvait donner 100 % : avec la jauge, l'écart pardonné dépassait le rond jaune. Maintenant, le rond grandit avec l'écart pardonné, et la note tombe à 0 juste après son bord. Un test pique exprès à côté, avec la jauge, et doit obtenir 0.

### Le repassage : lâcher au bon moment

Tant qu'on garde appuyé, le fer chauffe. En lâchant, on le lève, et le pli est noté selon la distance entre sa chaleur et le milieu de la zone verte.

- **Trop froid ou trop chaud, ce n'est pas pareil.** Trop froid, le pli reste et le vêtement est froissé. Un peu trop chaud, le tissu roussit, et la note baisse plus vite. Beaucoup trop chaud, il brûle : c'est une grosse erreur. `hasBurnMark()` décide pour la note et pour le dessin, donc les deux sont toujours d'accord.
- **À 100, le fer se lève tout seul.** Oublier de lâcher ne bloque donc pas la partie, mais le pli est brûlé.
- **Un appui très court ne compte pas.** En dessous de 8 degrés, c'est sans doute une erreur de doigt.

**`isHeld` et `isHeating` ne disent pas la même chose.** Le premier dit que le doigt est appuyé, le second que le fer chauffe. Quand le fer se lève tout seul à 100, le doigt est encore appuyé : sans cette différence, une touche gardée enfoncée relancerait la chauffe sur le pli suivant.

**Lever le fer est écrit une seule fois**, dans `lift()`. Que la joueuse lâche ou que le fer arrive à 100, le pli est noté de la même façon.

**La zone verte suit la difficulté.** Le dessin et la note lisent la même valeur, `zone` et `tolerance` : lâcher dans le vert donne donc toujours tous les points.

### La broderie : se souvenir du motif

Le motif s'affiche quelques secondes, puis disparaît. Il faut le refaire sur la grille.

**Une case est un numéro.** On compte de gauche à droite, puis de haut en bas. Le motif et les croix de la joueuse sont deux `Set` de numéros. Savoir si une croix est bonne revient à demander si le motif contient ce numéro : pas besoin de parcourir un tableau à deux dimensions.

**Une croix mal placée retire un point.** Sinon, il suffirait de remplir la grille au hasard. La partie finit quand il y a autant de croix que dans le motif, ou quand le temps est écoulé. À la fin, les erreurs sont montrées sur la grille.

**Le motif est toujours symétrique**, car chaque ligne l'est. Il est tiré au sort, mais on n'a que la moitié à retenir.

**Ici, l'outil n'élargit pas de zone** : viser une case est facile. Le tambour à broder laisse donc plus de temps, surtout pour mémoriser.

### Du hasard, mais parmi des choix écrits à l'avance

Refaire toujours le même rang devient vite ennuyeux. Mais avec des mailles totalement au hasard, on aurait parfois un rang trop facile, ou qui ne ressemble à aucun point de tricot.

`chart.ts` contient donc, pour chaque tricot, plusieurs **motifs** écrits à l'avance. `getChart()` en tire un pour toute la partie, avec un point de départ au hasard, puis le répète.

La partie change à chaque fois, mais la difficulté reste choisie. Pour ajouter un motif, on ajoute une liste. Le tissage, les boutons et le repassage font pareil, avec une liste de motifs, de places ou de chaleurs.

### `random` en paramètre, pour des tests fiables

**Le problème.** Un test qui dépend du hasard peut réussir un jour et échouer le lendemain, sans que le code ait changé.

**Comment ça marche.** Le hasard arrive de l'extérieur, avec une valeur par défaut :

```ts
export function getChart(pattern: string, random = Math.random): StitchType[]
```

Le jeu appelle `getChart('beanie')` et reçoit un vrai tirage. Un test appelle `getChart('cardigan', () => 0.5)` et obtient toujours la même grille. `getSeam()`, `getButtonRow()`, `getFolds()`, `getMotif()` et `getDraft()` font pareil.

**L'intérêt.** C'est une petite **injection de dépendance** : la fonction reçoit ce dont elle a besoin au lieu d'aller le chercher. Symfony fait la même chose quand il donne ses services à un constructeur.

### Un robot joue dans les tests

Comment tester un jeu d'adresse ? `StitchingGame` ne dépend ni de React ni d'un écran : le test peut donc appeler `update()` en boucle, image par image, et jouer une partie entière en quelques millisecondes.

Un petit robot, la fonction `sew()`, appuie du côté où se trouve la ligne. Il doit avoir plus de 95. Un autre ne touche à rien, et doit rester sous 50. On vérifie ainsi que le jeu est faisable, et qu'il ne donne pas de points gratuits.

### Ce que les jeux partagent, et ce qu'ils ne partagent pas

Avec un deuxième jeu, deux choses étaient à écrire en double : le dessin du tissu et la façon de noter un écart. Elles sont sorties de la coupe, dans `drawCloth.ts` et `difficulty.ts`. La soie est ainsi plus difficile partout, avec le même réglage.

Les règles, elles, restent séparées. Il n'y a pas de classe parente commune : la coupe suit une souris, la piqûre avance toute seule, le tricot suit un geste, les boutons et le tissage attendent un appui au bon moment, le repassage attend qu'on lâche, la broderie fait travailler la mémoire. Une classe parente aurait surtout des exceptions. L'interface `MiniGame` suffit.

**`moveTo` est facultative.** Seuls la coupe et le tricot suivent la souris. Dans les autres jeux, `moveTo()` serait une méthode vide : l'interface demanderait trop. Un `?` règle le problème, et les jeux qui n'en ont pas besoin ne l'écrivent plus :

```ts
moveTo?(point: Point): void
```

`MiniGameCanvas` l'appelle avec `game.moveTo?.(point)` : si la méthode n'existe pas, il ne se passe rien. C'est le « I » de SOLID : ne pas obliger une classe à écrire ce dont elle ne se sert pas.

### Le compte à rebours est dans `MiniGameCanvas`

La partie commençait trop vite. Le compte à rebours de trois secondes n'est pas dans `StitchingGame`, mais dans le composant qui fait tourner tous les jeux. La coupe l'a donc aussi, et les prochains l'auront sans rien écrire.

Le tissage est la seule exception : il compte « 1, 2, 3, 4 » en musique, pour donner le rythme.

Pendant le compte à rebours, `update()` n'est pas appelé et les clics sont ignorés : le jeu ne sait même pas qu'il attend.

### S'entraîner ne laisse aucune trace

« M'entraîner d'abord » lance exactement le même jeu. La seule différence est une ligne de `StepGame` : la note n'est envoyée que si ce n'est pas un essai. Une vraie note, elle, est définitive : la joueuse peut donc apprendre sans risque.

### Un vêtement en cinq couches

Douze modèles, quatre tissus et quatorze couleurs à choisir jusqu'à quatre fois : dessiner chaque combinaison est impossible. `GarmentIcon` reprend l'idée du masque, avec cinq couches superposées :

1. **le tissu principal**, dans sa couleur ;
2. **la deuxième couleur**, ou la même que le tissu s'il n'y en a qu'une ;
3. **le fil** : broderies, rayures et franges ;
4. **les boutons** ;
5. **les ombres** : les contours, les plis et la texture du tissu.

Les quatre premières sont des masques, coloriés par le CSS. La cinquième est une vraie image, posée par-dessus.

**Une planche au lieu de douze fichiers.** Chaque image contient les douze modèles côte à côte. Pour les ombres, il y a aussi une ligne par tissu. On agrandit la planche pour n'en voir qu'une case, puis on la décale jusqu'à la bonne :

```ts
function toPercent(position: number, count: number): string {
  return `${(position / (count - 1)) * 100}%`
}
```

Pourquoi `count - 1` ? En CSS, 0 % montre la première case et 100 % la dernière. Entre douze cases, il y a onze pas.

L'ordre des modèles et des tissus dans `GarmentIcon.tsx` doit donc rester celui des images.

**Les défauts s'ajoutent par-dessus.** `garment-flaws.png` a une colonne par modèle et deux lignes par étape : petit défaut, puis gros défaut. Au tissage, seuls le plaid et le coussin en ont, car eux seuls sont tissés. `GarmentIcon` pose une couche par étape ratée. Le paramètre `flaws` est facultatif et vaut une liste vide : là où l'on choisit un modèle, le vêtement reste donc toujours propre.

### Une fonction pour les trois actions de l'atelier

Dans `useWorkshop`, acheter, déplacer et décorer ont les mêmes étapes : bloquer les boutons, essayer, afficher une erreur si besoin, débloquer. `run` écrit ces étapes une seule fois, et reçoit l'action à faire :

```ts
function move(itemId: number, placed: boolean) {
  return run(async () => {
    await moveItem(itemId, placed)
    updateItem(itemId, { placed })
  })
}
```

L'écran ne change qu'**après** la réponse de l'API. Si elle échoue, rien n'a bougé dans la pièce.

### Charger deux choses en même temps, avec `Promise.all`

L'atelier a besoin des objets et du papier peint. L'un ne dépend pas de l'autre : on lance donc les deux requêtes ensemble, au lieu d'attendre la première pour commencer la seconde. `Promise.all` attend que les deux soient arrivées. Si l'une échoue, on affiche une seule erreur.

### Un type construit à partir d'un autre, avec `Omit`

Un meuble de l'atelier ressemble à un outil, mais son code peut aussi être `rug` ou `cat` :

```ts
export type Furnishing = Omit<Item, 'code'> & { code: FurnitureCode }
```

`Omit` reprend tout `Item` sauf `code`, puis on ajoute le nouveau `code`. Si `Item` reçoit un champ un jour, `Furnishing` l'aura aussi.

**Une union pour deux sortes d'objets.** L'API renvoie les meubles et les papiers peints dans la même liste, mais un papier n'a pas de place dans la pièce :

```ts
export type WorkshopItem = Furnishing | WallpaperItem
```

Le `|` veut dire « l'un ou l'autre ». `category` dit lequel : après un test sur `'wallpaper'`, TypeScript sait que `code` est un code de papier peint. `useWorkshop` fait ce tri une fois, et `FurnitureList` ne peut plus recevoir un papier peint par erreur.

Le `&` sert aussi pour la couture : `Garment` contient ce qu'il faut pour dessiner un vêtement, et `Creation` y ajoute `id`, `name`, `steps` et `scores`. Un vêtement commencé peut donc être donné tel quel à `GarmentIcon`.

### L'ordre des meubles est celui de la liste

Dans `furniture.ts`, les meubles sont rangés du fond de la pièce vers l'avant. Le navigateur dessine chaque image par-dessus la précédente : le chat apparaît donc sur le tapis, sans utiliser `z-index`.

### Des positions en pourcentages

Dans `places.ts`, les positions sont en pixels de l'image d'origine (720 × 405). `VillageMap` les transforme en pourcentages. Les zones cliquables restent donc au bon endroit, quelle que soit la taille de l'écran.

### La pièce ne bouge pas quand on choisit un objet

Les textes des outils n'ont pas tous la même longueur. Si la page grandissait avec eux, la barre de défilement du navigateur apparaîtrait par moments et décalerait tout le jeu. Sur grand écran, la page a donc la hauteur de l'écran, et c'est le panneau de droite qui défile. `scrollbar-gutter: stable` garde la place de sa barre de défilement, même quand elle est cachée. Ces règles sont dans `RoomLayout.css`, donc l'atelier en profite aussi.

Sur téléphone, la boîte de dialogue du village a une hauteur minimale pour la même raison : la plupart des lieux gardent la même hauteur de boîte.

### Sur téléphone, chaque pixel compte

- **L'en-tête tient sur une ligne.** À 385 px de large ou moins, le titre du jeu est caché à l'œil, mais reste dans la page : un lecteur d'écran le lit toujours. `display: none` l'aurait supprimé pour tout le monde.
- **Les boutons restent assez grands pour un doigt** : 40 px de haut dans l'en-tête, 44 px dans la boîte de dialogue.
- **Le bouton de la boîte prend toute la largeur** : il est facile à atteindre avec les deux mains.

**Un mot long ne doit pas élargir la page.** Une colonne de grille ne descend pas toute seule sous la largeur de son plus long mot. Sur un iPhone SE, « L'entraînement » poussait donc tout le cadre des résultats hors de la feuille. `grid-template-columns: minmax(0, 1fr)` fixe ce minimum à zéro : c'est le texte qui passe à la ligne ([MDN](https://developer.mozilla.org/fr/docs/Web/CSS/minmax)). Le titre était aussi trop gros : `.series-result h3` visait tous les titres du cadre, même celui du petit panneau de nuit. `.series-result > h3` ne vise que le sien.

### Lire ou répondre, sans défiler sans fin

**Le problème.** Sur téléphone, le texte et les questions étaient l'un sous l'autre. Un article de 1 800 mots faisait des dizaines d'écrans : pour vérifier un passage, il fallait tout remonter, puis tout redescendre.

**Deux onglets.** Quand un lieu a un document, `RoomLayout` reçoit `reading` et affiche deux onglets fixes en bas de l'écran : le document, et la question. Un nouveau document s'ouvre toujours en premier. Ensuite on reste sur les questions tant que le document ne change pas. L'onglet caché n'est pas retiré de la page, seulement masqué en CSS : l'émission continue de jouer pendant qu'on répond, et chaque onglet retrouve sa place. Sur grand écran, les onglets n'existent pas, car tout est déjà visible.

**Des pages plutôt qu'une zone qui défile.** Une zone qui défile dans la page aurait la même longueur, et on y perd vite son repère. Une page a un numéro : « c'était page 3 » se retrouve d'un geste.

**Le navigateur coupe le texte lui-même.** `PagedText` ne compte ni les mots ni les lignes. Il demande des colonnes CSS aussi larges que l'écran et d'une hauteur fixe : le texte qui dépasse passe dans la colonne suivante, donc à la page suivante ([MDN, colonnes](https://developer.mozilla.org/fr/docs/Web/CSS/column-fill)). La même solution marche pour un article, une émission ou une leçon, sur tous les écrans. `scroll-snap` arrête le doigt pile sur une page ([MDN](https://developer.mozilla.org/fr/docs/Web/CSS/scroll-snap-type)). Une colonne n'est pas un élément, donc des repères invisibles, un par page, servent de points d'arrêt.

**Compter les pages.** Un [`ResizeObserver`](https://developer.mozilla.org/fr/docs/Web/API/ResizeObserver) prévient quand la place change : téléphone tourné, ou texte de nouveau visible. C'est le pattern **Observer**, comme pour le bouton d'installation. `PagedText` recompte alors ses pages et revient à la dernière lue.

### Le jeu s'installe comme une appli

**Pourquoi.** On révise plus souvent quand le jeu est à un doigt de distance, avec son icône à côté des autres applis. Une vraie appli demanderait deux codes de plus, un pour l'App Store et un pour Android. Une PWA (« progressive web app ») reste le même site, et le navigateur l'installe.

**Comment ça marche.** Il faut trois choses ([MDN](https://developer.mozilla.org/fr/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)) :

- **Une adresse en HTTPS.** Caddy s'en charge.
- **Un manifeste.** C'est la carte d'identité de l'appli : son nom, ses icônes, sa couleur, et `display`, qui cache la barre d'adresse.
- **Un service worker.** C'est un petit programme que le navigateur garde à côté de la page. Chaque demande passe par lui, et il peut répondre avec un fichier déjà gardé ([MDN](https://developer.mozilla.org/fr/docs/Web/API/Service_Worker_API/Using_Service_Workers)). C'est le pattern **Proxy** : la page croit parler au serveur, et un intermédiaire décide.

`vite-plugin-pwa` écrit le manifeste et le service worker à chaque construction, car lui seul connaît le nom des fichiers finis. Tout est réglé dans `vite.config.ts`.

**Ce qui est gardé, et ce qui ne l'est pas.** Les pages, les images et la police sont gardées : 1,3 Mo, et le jeu s'ouvre tout de suite. Les enregistrements de la radio restent en ligne, car ils pèsent 38 Mo. L'API n'est jamais gardée : un solde de sous d'hier serait faux. Sans Internet, le jeu s'ouvre donc, et `OfflineNotice` explique pourquoi on ne peut pas jouer. Quand la connexion revient, `AuthProvider` recharge la joueuse tout seul.

**La mise à jour attend un oui.** Une nouvelle version s'installe à côté de l'ancienne, puis attend. On pourrait recharger la page aussitôt, mais une série en cours serait perdue. `UpdateNotice` pose donc la question. Une appli peut rester ouverte des jours : on cherche aussi une nouvelle version à chaque retour dans le jeu.

**Le bouton « Installer le jeu ».** Chrome et Edge envoient un événement, `beforeinstallprompt`, une seule fois et très tôt. Aucun composant n'est encore affiché. `pwa/installPrompt.ts` le garde donc hors de React, et `InstallButton` le lit avec [`useSyncExternalStore`](https://fr.react.dev/reference/react/useSyncExternalStore), le hook prévu pour les données qui vivent hors de React. C'est le pattern **Observer** : le composant s'abonne, et il est prévenu quand la valeur change. Safari n'a pas cet événement : sur iPhone, le bouton montre [où toucher](https://support.apple.com/fr-fr/guide/iphone/iphea86e5236/ios).

**Tout l'écran sur Android.** Le manifeste demande `display: fullscreen` : Android cache alors toutes ses barres. Un iPhone ne connaît pas ce mode et retombe sur `standalone` ([MDN](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/display)). Mais selon la façon dont l'icône a été créée, certains téléphones gardent une barre avec l'adresse du site. `pwa/fullscreen.ts` a donc un deuxième moyen : demander le plein écran à la page elle-même, avec [`requestFullscreen`](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen).

Un navigateur ne l'accepte qu'après un geste, sinon n'importe quelle publicité prendrait tout l'écran. On attend donc le premier toucher. Dans un onglet ordinaire, rien n'est forcé : un bouton des réglages le propose, et le choix est retenu. Et si la joueuse sort du plein écran par un geste du téléphone, on la laisse tranquille jusqu'à son prochain retour dans le jeu.

La couleur du manifeste (`theme_color`) est le brun des pièces : si une barre reste, elle se fond dans le décor.

**Glisser vers le bas ne recharge plus la page.** Chrome recharge une page qu'on tire vers le bas, et la série en cours se fermait. `overscroll-behavior-y: none`, sur toute la page, coupe ce geste ([MDN](https://developer.mozilla.org/fr/docs/Web/CSS/overscroll-behavior)).

**À savoir pendant le développement.** Le service worker n'existe pas avec `npm run dev` : sinon il rendrait d'anciens fichiers pendant qu'on code. Pour l'essayer, il faut `npm run build`, puis `npm run preview`.

### Garder un mot sans quitter son texte

**Pourquoi.** On apprend un mot quand on le rencontre dans une phrase, puis quand on le retrouve plus tard. Le carnet garde donc trois choses : le mot, son sens dans cette phrase, et la phrase elle-même.

**Le geste est celui du téléphone.** Pour choisir un mot, un appui long suffit, et le navigateur sait déjà le faire. `WordPicker` écoute l'événement [`selectionchange`](https://developer.mozilla.org/fr/docs/Web/API/Document/selectionchange_event) et propose « Garder ». Rien n'est ajouté aux textes : la bibliothèque, la gazette ou une leçon marchent sans le savoir. Un bouton apparaît aussi après chaque correction, dans tous les lieux qui apprennent un mot précis.

**La réponse reste secrète.** Pendant une question, `ExerciseCard` pose `data-unanswered` sur son cadre. La fiche garde alors le mot sans montrer sa définition.

**Le carnet est une boîte de dialogue, pas une page.** On l'ouvre depuis la barre du haut, n'importe où, et on retrouve sa série comme on l'a laissée. Une page aurait fait perdre la question en cours. « Mes progrès » a quitté l'atelier pour le rejoindre.

**La définition est sous un rabat.** Se forcer à se souvenir avant de vérifier aide à retenir. On soulève le rabat, puis on dit « Je le sais » ou « À revoir ». Il n'y a ni note ni sous : c'est un carnet, pas un exercice.

**Un état partagé, avec un Provider.** La barre du haut ouvre le carnet, une correction y ajoute un mot, et le livre l'affiche. `NotebookProvider` tient la liste une seule fois, et `useNotebook()` la donne à qui en a besoin. C'est le même pattern que `AuthProvider`. Sa clé est le numéro du compte : une autre joueuse sur le même ordinateur ne voit jamais les mots de la première.

### Garder un mot dans tous les lieux

**Chaque lieu apprend autre chose.** Le pont apprend un connecteur, le café une expression, le marché un mot, la scène une réplique. À la bibliothèque, à la radio et à la gazette, la question porte souvent sur tout le texte : aucun mot précis à proposer. `getLearnedWords()` répond à une seule question : « qu'est-ce que cette phrase apprend ? » Elle rend une liste, qui peut être vide. `KeepWords` l'affiche sans connaître les lieux.

**Garder aussi les autres réponses.** Au pont, l'explication dit déjà pourquoi « puisque » ne va pas. Ces mots valent la peine d'être gardés : ils ont leur propre bouton. Ils n'emportent pas la phrase, car ils n'y vont pas.

**Quand il n'y a pas de mot à proposer**, une ligne rappelle le geste : un appui long. Les réponses se sélectionnent aussi. Avant, c'étaient des boutons désactivés, et on ne peut pas sélectionner le texte d'un bouton de façon fiable. Une fois la question corrigée, il n'y a plus rien à cliquer : `ChoiceList` les écrit donc dans de simples paragraphes.

**Le lieu suit le mot.** Au champ et à l'Académie, une phrase vient d'un autre lieu. Le cadre de l'exercice porte donc `data-place`, et `readSelection()` le lit avec [`closest()`](https://developer.mozilla.org/fr/docs/Web/API/Element/closest). Un mot du café revu au champ reste rangé au café.

**Les connecteurs dans le dictionnaire.** « Bien que » ou « en revanche » ont leur nature à eux, `connecteur`, et leur filtre dans le carnet. Leur sens vient des explications du pont, dans `scripts/dictionary-connectors.json`. On les reconnaît ainsi n'importe où, dans un article comme dans une leçon. Quand le mot est aussi un nom, comme « or », le sens du Wiktionnaire passe devant.

### Un dictionnaire sans serveur

**D'où viennent les définitions.** Du [Wiktionnaire](https://fr.wiktionary.org), sous licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr) : on peut les copier, à condition de les citer. Deux jeux de données publics les donnent déjà triées : [les mots et leurs formes](https://huggingface.co/datasets/verbarium/french-dictionary-clean-enriched), et [les expressions](https://huggingface.co/datasets/FrancescoPeriti/Dbnary-fr). `scripts/dictionary-extra.json` ajoute les expressions du jeu qui manquaient, avec la définition que le jeu donnait déjà. Le Wiktionnaire est écrit par des bénévoles : la fiche propose aussi un lien vers le [CNRTL](https://www.cnrtl.fr), le portail lexical du CNRS, et on peut toujours écrire sa propre définition.

**Pourquoi pas une table MySQL.** Le dictionnaire ne change jamais et ne dépend de personne. Des fichiers JSON suffisent, et nginx les sert sans réveiller PHP. Mais un seul fichier pèserait 14 Mo.

**Comment trouver le bon morceau.** C'est l'idée d'une **table de hachage**. Un petit calcul transforme chaque mot en un nombre entre 0 et 511. Le script range le mot dans ce fichier, et le navigateur refait le même calcul pour le retrouver. Il charge donc une vingtaine de kilo-octets au lieu de 14 Mo. Le calcul existe deux fois, en Python et en TypeScript : un test vérifie qu'ils donnent le même résultat.

**Retrouver « broyer du noir » en touchant « noir ».** `lookUp()` cherche les expressions rangées sous « noir », puis `matchExpression()` regarde si l'une d'elles est dans la phrase. « Broie » est une forme de « broyer », donc l'expression est reconnue même conjuguée. « Son vin » vaut aussi « mon vin ». L'expression passe devant : dans « il broie du noir », la couleur n'aide pas.

**Ses limites.** Quelques mots très récents manquent. Un mot peut aussi avoir un sens ancien en premier : la joueuse choisit celui qui va avec sa phrase.

### Des filtres qui se combinent

Le carnet trie les mots selon quatre critères : vocabulaire, expression ou connecteur, à revoir ou su, le lieu de la rencontre, et la recherche. Ils tiennent dans un seul objet, `WordFilter`, où `null` veut dire « tous ». `filterWords()` garde un mot quand il passe les quatre critères.

L'intérêt d'un seul objet : effacer les filtres, c'est remettre `NO_FILTER`, et un nouveau critère s'ajoute dans un seul fichier. Tout se passe dans le navigateur, car la liste entière est déjà chargée : pas de requête, donc pas d'attente.

Chaque bouton affiche le nombre de mots qu'il montrera. Ce nombre vient de la même fonction, appelée avec ce critère en plus des autres : il ne peut pas contredire la liste. On sait ainsi avant de toucher qu'un filtre ne donnera rien.

`FilterRow` est un composant générique, `FilterRow<Id>` : il accepte n'importe quelle série de choix, et TypeScript vérifie que `onSelect` reçoit bien un choix de cette série. La documentation de TypeScript l'explique : [Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html).

### « Ou » n'est pas « où »

MySQL compare les textes sans regarder les accents. Avec la contrainte « un mot une seule fois par carnet », garder « ou » aurait interdit « où ». La colonne `text` de `SavedWord` utilise donc la [collation](https://dev.mysql.com/doc/refman/8.4/en/charset-binary-collations.html) `utf8mb4_bin`, qui compare lettre par lettre.

### L'animation est confiée au CSS

React donne la position d'arrivée et la durée, et une transition CSS fait le mouvement. Sinon, il faudrait redessiner le composant des dizaines de fois par seconde.

Certaines personnes demandent à leur ordinateur de limiter les animations. Le CSS respecte ce réglage avec `prefers-reduced-motion` : l'héroïne passe d'un point à l'autre sans glisser.

### Une bulle d'aide ouverte par le navigateur

Les règles prenaient de la place pendant l'exercice. `InfoBubble` les range derrière un bouton « Comment jouer », avec l'attribut HTML [`popover`](https://developer.mozilla.org/fr/docs/Web/API/Popover_API) :

```tsx
<button popoverTarget={id}>…</button>
<section id={id} popover="auto">…</section>
```

Le navigateur ouvre la bulle, la place au-dessus de tout, et la ferme avec Échap ou un clic à côté. Il n'y a donc ni `useState`, ni écouteur de clavier à écrire. `useId` donne un identifiant unique, pour relier le bouton à sa bulle.

Au village, la bulle de bienvenue s'ouvre seule pour une nouvelle joueuse. Le HTML ne sait pas faire ça : `opensAtStart` appelle `showPopover()` dans un `useEffect`.

### Le tutoriel ne retient rien

**Le problème.** Il faut savoir où en est la joueuse : gagner des sous, acheter, coudre, vendre. On pourrait ajouter une colonne « étape du tutoriel », mais il faudrait la mettre à jour partout, et elle pourrait se tromper.

**Comment ça marche ici.** `TutorialTracker` regarde ce que la joueuse a **déjà fait** : une série finie, du tissu et du fil en stock, un vêtement fini, un vêtement vendu. Il n'y a ni colonne ni migration, et les anciens comptes sont à jour tout seuls. Commencer un vêtement vide le stock, donc un vêtement commencé compte aussi pour l'étape des achats.

Côté React, `TUTORIAL_STEPS` donne les textes et le lieu de chaque étape, et `getNextStep()` renvoie la première qui manque. `TutorialNotice` l'annonce avec une étoile et le nombre d'étapes qui restent. La fiche ne s'ouvre que sur demande, pour ne pas cacher la carte. Si l'API du tutoriel tombe en panne, le village marche quand même : une aide ne doit jamais bloquer le jeu.

### Un seul cadre pour les pages d'avant le jeu

La connexion et l'inscription se ressemblent : Lucette, des champs, un bouton, deux liens. Avant, chaque page recopiait aussi l'envoi, le chargement et l'erreur. `EntranceForm` s'occupe maintenant de tout ça, et chaque page ne donne que ce qui change : ses textes, ses champs et ce qu'il faut faire à l'envoi.

**C'est de la composition** : la page passe ses champs avec `children`, comme on glisse une lettre dans une enveloppe. `EntranceForm` ne sait pas s'il entoure un email ou deux mots de passe. **L'intérêt** : une nouvelle page tient en quelques lignes, et une amélioration du cadre profite à toutes.

Si `onSubmit` échoue, le cadre affiche le message de l'erreur. La page n'a donc pas de `try` : elle raconte seulement ce qui se passe quand tout va bien.

**Des champs de la même taille.** Le bouton « Voir » est posé dans le champ, et non à côté. Un mot de passe et un email ont donc exactement la même largeur et la même hauteur.

**L'accueil suit l'heure.** De 20 h à 7 h, le village est éclairé et la musique est celle de la nuit. Ce n'est que le décor : la nuit du jeu, elle, dépend de la tournée.

### Un personnage qui parle

`Speech` affiche un portrait, un nom et une bulle. Il remplace l'ancien `HostSpeech`, et sert maintenant aussi au village.

`useTypewriter` écrit le texte peu à peu. **Trois précautions** :

- **un clic affiche tout** : on n'attend jamais la fin d'une phrase déjà lue ;
- **un lecteur d'écran lit la phrase entière d'un coup**, dans un texte caché à l'œil. Les lettres animées sont marquées `aria-hidden` ;
- **la bulle a tout de suite sa taille finale** : la partie pas encore dite est là, mais invisible. Sinon, la page bougerait à chaque ligne.

Avec `prefers-reduced-motion`, le texte s'affiche d'un coup. Les tests utilisent ce réglage, donc ils n'attendent pas.

### Un portrait de nuit pour chacun

La nuit, chaque habitant fait ce que son texte raconte : Basile tient sa lanterne, Marius range ses verres, Colette lit à la bougie, Hortense a allumé ses chandeliers, et Firmin est en bonnet de nuit. La lumière du portrait vient de cet objet.

`Host` demande donc deux images, `portrait` et `nightPortrait`. **L'intérêt de rendre la seconde obligatoire** : si on ajoute un habitant sans son portrait de nuit, TypeScript refuse de compiler. L'oubli se voit tout de suite, et pas un soir dans le jeu. `Speech` reçoit `isNight` et choisit. Avant, Lucette avait deux objets, `GUIDE` et `SLEEPY_GUIDE` : il n'en faut plus qu'un.

Le personnage du compte est dessiné à partir de ses choix, sur un fond transparent. La nuit, seul ce fond change : `.speech-night` met son atelier éclairé derrière lui, avec une simple image de fond en CSS. Les portraits des habitants, eux, sont opaques et la cachent.

### Un personnage à soi

À la première visite, Lucette accueille la joueuse, lui demande son prénom, puis à quoi elle ressemble. L'apparence se change ensuite dans les réglages. Le genre, non : il se choisit une seule fois.

**Un genre qui ne peut pas changer.** On pourrait vérifier dans le contrôleur que personne ne le modifie. Mais une vérification s'oublie. Ici, `Hero` n'a pas de méthode pour le changer, et `UpdateHeroRequest` n'a pas de champ `gender`. Il n'y a rien à vérifier : c'est impossible à écrire.

**`Look`, un embeddable de Doctrine.** Coiffure, couleur des cheveux, peau, vêtement, écharpe et lunettes vont toujours ensemble. `Look` les réunit dans un objet qui ne change jamais : pour une nouvelle coupe, on le remplace en entier. C'est un [value object](#value-object--des-valeurs-qui-vont-ensemble), mais enregistré. Avec [`#[ORM\Embedded]`](https://www.doctrine-project.org/projects/doctrine-orm/en/current/tutorials/embeddables.html), ses colonnes vivent dans la table `hero` : on a un objet de plus dans le code, sans table de plus en base.

**Une règle à sa place.** Chaque coiffure va avec un genre. `Haircut::suits()` le sait, et `Hero::changeLook()` refuse un mauvais mélange. L'écran ne propose que les bonnes coupes, mais l'API ne lui fait pas confiance.

### Des milliers de personnages, sans des milliers d'images

**Le problème.** Dix coiffures, cinq couleurs de cheveux, quatre peaux, cinq vêtements, une écharpe de cinq couleurs ou aucune, des lunettes ou pas : cela fait 12 000 apparences. On ne peut pas dessiner 12 000 images.

**La solution.** On dessine des **calques** (le corps, le visage, les cheveux, l'écharpe, les lunettes), et on les empile. Dans `layers.json`, un pixel n'a pas de couleur, mais une lettre : `h` pour « cheveux », `f` pour « écharpe ». `drawHero.ts` remplace chaque lettre par la vraie couleur au moment de dessiner sur un `canvas`.

**L'intérêt.** Ajouter une couleur de cheveux, c'est ajouter une ligne dans `looks.ts`. Ajouter une coiffure, c'est ajouter ses calques. Rien d'autre ne change.

**Comment les décors l'affichent.** `HeroProvider` met l'image dans une variable CSS, `--hero-sprite`. La carte, le pont, le marché et le café s'en servent comme d'un fichier. Ils ne savent pas qu'elle vient d'être dessinée.

### Des textes qui s'adressent à la bonne personne

**Le problème.** Les textes disaient « Te voilà arrivée ». Il faut maintenant un prénom, et le bon accord. Écrire chaque phrase deux fois doublerait le travail, et les deux versions finiraient par être différentes.

**La solution.** Un petit code dans le texte : `{name}` pour le prénom, `{arrivée|arrivé}` pour l'accord. `personalize()` le remplace. C'est une [fonction pure](#fonction-pure), appelée à un seul endroit, dans `Speech` : tous les habitants en profitent, sans y penser.

**Pourquoi renvoie-t-elle des morceaux ?** Le prénom est mis en couleur dans la bulle. Chercher le prénom dans la phrase terminée serait risqué : pour quelqu'un qui s'appelle « Pont », le mot « pont » serait coloré aussi. `personalize()` découpe donc la phrase, et marque le morceau qui est le prénom.

### Les signes de la carte

Avant, un point flottait au-dessus de chaque lieu, et rien ne disait ce qu'il voulait dire. Maintenant, une étiquette « ! » porte une couture par série encore payée. Quand la journée est finie, elle devient un bouton coché.

Les quatre dessins sont dans une seule image, rangés selon le nombre de séries qui restent. Le CSS la décale avec `--left`, le nombre donné par l'API. Il n'y a donc ni `if`, ni une classe par cas. Le nombre est aussi écrit à côté du nom du lieu, pour un lecteur d'écran.

### Les sorties sont dans la barre du haut

Le bouton « Retour au village » était dans le panneau de chaque lieu. Sur téléphone, il fallait descendre pour le trouver. Il est maintenant dans `Topbar`, toujours au même endroit.

`getExits(pathname)` est une **fonction pure** : elle reçoit l'adresse et renvoie les sorties. Les pages n'ont plus rien à transmettre, et un nouveau lieu a sa sortie sans une ligne de plus, puisqu'elle est lue dans `PLACES`.

### L'horloge suit l'heure de l'ordinateur

`getHandPixels()` calcule les pixels d'une aiguille à partir de l'heure. C'est aussi une fonction pure : le test lui donne une heure précise, sans attendre. On dessine des carrés dans un SVG plutôt qu'une image qui tourne, car une image penchée rendrait les pixels flous. `PixelClock` sert deux fois : sur la tour de l'académie, au village, et dans sa salle.

### Les pièces tombent en CSS

`CoinPile` calcule seulement la place de chaque pièce dans le tas, puis la donne au CSS avec des variables (`--column`, `--row`, `--order`). Le CSS les fait tomber une par une, avec un délai qui dépend de `--order`. Au-delà de 22 sous, le tas ne grandit plus : la somme est écrite en dessous.

Le résultat ne s'affiche qu'une fois, juste après la série : en revenant plus tard, on arrive à l'accueil du lieu. Si la joueuse a demandé moins d'animations dans son système (`prefers-reduced-motion`), rien ne bouge.

### Les fichiers d'un composant sont rangés ensemble

C'est la **colocation** : le composant, son CSS et son test changent ensemble, donc ils sont dans le même dossier. On voit tout de suite s'il manque un test.

On n'utilise pas d'`index.ts` dans ces dossiers. L'import serait un peu plus court, mais l'éditeur serait vite rempli d'onglets portant tous le même nom.

Pour aller plus loin : [File Structure](https://legacy.reactjs.org/docs/faq-structure.html).

### Pas d'interface quand il n'y a qu'une version

Une interface sert quand plusieurs classes font la même chose de façons différentes. `ItemPurchaser`, `MaterialPurchaser`, `GarmentPlanner`, `CreationStarter`, `GarmentPricer`, `CreationSeller` et `AnswerRecorder` n'ont qu'une version : une interface ajouterait un fichier sans rien apporter. On la créera le jour où une deuxième version existera.

C'est ce qui est arrivé à `ExercisePicker` : une simple classe au début, puis [une interface](#strategy-côté-serveur--une-classe-par-façon-de-tirer) quand le champ a apporté une deuxième façon de tirer.

`MiniGame` en a une aussi : sept jeux existent, et `MiniGameCanvas` doit pouvoir tous les faire tourner.

On utilise déjà des interfaces là où elles servent, celles de Symfony et de Doctrine : `EntityManagerInterface`, `UserPasswordHasherInterface`.

### Le style est vérifié par un outil

ESLint vérifie le code React, et PHP-CS-Fixer vérifie le code PHP avec les règles officielles de Symfony (`backend/.php-cs-fixer.dist.php`). C'est l'équivalent de Pint dans Laravel.

L'intérêt : le style est le même partout, sans y penser, et une PR ne montre que les vrais changements. La CI refuse une PR dont le style n'est pas bon. `composer lint` vérifie, `composer lint:fix` corrige.

PHP-CS-Fixer ne regarde que la forme. Il ne cherche pas les bugs : c'est le rôle des tests.

## SOLID, avec des exemples du projet

| Principe | En une phrase | Dans ce projet |
| --- | --- | --- |
| **S** : responsabilité unique | Une classe a une seule raison de changer | `RegisterController` s'occupe du HTTP, `UserRegistration` de la règle. `Workbench` ne connaît que l'établi, `MaterialStock` que le stock, `GarmentPricer` que les prix, `Clientele` que les clientes, `ThemeAnalyzer` que les thèmes ratés |
| **O** : ouvert / fermé | On ajoute du nouveau sans modifier l'ancien | En partie : un nouveau parcours s'ajoute avec des données, sans toucher au code de l'API. Un tissu qui demande plus de fil aussi, avec `extraSpools`. Les boutons se vendent sans avoir touché à `MaterialPurchaser`, et les papiers peints sans avoir touché à `ItemPurchaser`. De nouvelles phrases s'ajoutent dans un fichier JSON, et un nouveau lieu avec un objet `ExerciseGame`, sans modifier `ExercisePage`. Une nouvelle façon de tirer une série est une nouvelle classe, sans toucher aux autres. Un nouveau mini-jeu s'ajoute dans `GAMES`, sans modifier `MiniGameCanvas` |
| **L** : substitution de Liskov | Une classe peut remplacer son type parent sans surprise | `MiniGameCanvas` accepte n'importe quel `MiniGame`. `CuttingGame`, `StitchingGame`, `KnittingGame`, `ButtonsGame`, `IroningGame`, `EmbroideryGame` et `WeavingGame` y passent sans qu'il fasse la différence. `SeriesStarter` accepte de même n'importe quel `ExercisePicker` |
| **I** : interfaces séparées | Mieux vaut plusieurs petites interfaces qu'une grosse | `MiniGame` ne contient que ce dont `MiniGameCanvas` a besoin, rien sur l'API, et `moveTo` y est facultative. Symfony le fait aussi : `UserInterface` et `PasswordAuthenticatedUserInterface` sont séparées |
| **D** : inversion des dépendances | On dépend d'un contrat, pas d'un détail | Les services demandent `EntityManagerInterface` et `UserPasswordHasherInterface`. `SeriesStarter` se sert du contrat `ExercisePicker`, sans connaître les classes qui tirent les exercices |

Deux patterns sont **prévus, mais pas encore codés** :

- **Strategy**, déjà utilisé pour les mini-jeux, l'écran des lieux et le tirage des exercices, pourra servir aussi pour la **correction** des exercices, le jour où il y en aura de plusieurs types : chacun aurait sa façon de corriger, derrière une même interface. Pour l'instant, il n'y a que des phrases à trou ;
- **Adapter** pour la correction par IA : le reste du code ne connaîtra pas le service d'IA utilisé.

Une idée est aussi notée pour plus tard : **du rythme dans les autres mini-jeux**. `music` et `playNotes` sont déjà dans l'interface `MiniGame`, il reste à écrire la musique de chacun.

## Limites connues

- **Un casque Bluetooth peut décaler le tissage.** Il ajoute un retard que le navigateur n'annonce pas toujours. Mieux vaut jouer sans, ou se fier aux gestes qui descendent.
- **La musique n'a été vérifiée que par des calculs et une écoute sur un ordinateur.** Il reste à l'essayer sur téléphone.
- **Personne n'a encore écouté les extraits de la radio en entier.** Le début et la fin de chacun ont été contrôlés par une reconnaissance vocale. Le texte officiel, lui, gomme des hésitations et reformule parfois : on peut entendre une phrase un peu différente de celle qu'on lit.
- **Les transcriptions lissent un peu l'oral.** Certaines hésitations n'y sont pas.
- **La radio vient d'une seule émission.** Les thèmes sont ceux du DALF : éducation, santé, travail, justice, égalité, environnement, alimentation, culture. Mais comme c'est une émission sur le numérique, on y revient souvent. Les trois vidéos et les autres lieux élargissent.
- **La durée des trois vidéos n'est pas vérifiée.** YouTube ne la donne pas à un programme : il faut les ouvrir.
- **Une réponse rédigée est corrigée par des indices.** Voir [les limites](#corriger-une-réponse-écrite-sans-ia).
- **L'examen blanc n'est pas le vrai DALF.** On y écrit un essai, mais pas de synthèse entière, et il n'y a pas d'oral devant un jury. Voir [ses limites](#lacadémie--un-examen-blanc).
- **Les phrases doivent encore être relues par un professeur.** Elles ont été écrites pour le projet. Chaque page de dictionnaire a été ouverte, mais elle explique le mot ou le connecteur, pas la phrase ni le conseil de méthode. À la gazette, et pour les trente textes courts de la bibliothèque, les textes sont inventés, et la plupart des liens parlent seulement du même thème.
- **Des pages « En savoir plus » n'ont pas été relues.** Pour 15 thèmes des textes courts, le site refuse les outils automatiques. L'adresse et le titre viennent d'une recherche. Il faut ouvrir ces liens une fois à la main : ceux de vie-publique.fr, education.gouv.fr, solidarites.gouv.fr et info.gouv.fr.
- **Un essai est noté par celle qui l'écrit.** La grille aide, mais elle ne remplace pas un professeur.
- **Le brouillon d'un essai reste sur un seul appareil.** Il est dans le navigateur, pas sur le serveur.
- **Une série ratée compte aussi.** Même sans gagner un sou, elle utilise une des trois séries du jour.
- **Au champ, une petite série compte comme une grande.** Corriger une seule erreur rapporte 2 sous, mais utilise une des trois séries payées du jour. Mieux vaut attendre d'avoir six erreurs.
- **La limite du jour est comptée par quête.** Aujourd'hui, un lieu n'a qu'une quête, donc c'est pareil. S'il en avait deux, il aurait deux limites.
- **Une phrase retirée d'un fichier reste en base.** L'import crée et met à jour, mais ne supprime rien.
- **Changer un prix ou un texte demande encore une migration.** `app:game:install` crée ce qui manque, mais ne modifie pas ce qui existe.
- **Huit lieux ont leurs exercices, et le champ reprend les erreurs.** En trente séries nouvelles, la bibliothèque, la gazette et la radio rapportent environ 900 sous chacune, et plus depuis qu'elles ont plus de trente séries, le pont, le moulin et l'estrade 600 chacun, le marché et le café 300 chacun. Comme trois séries sont payées par jour, il faut au moins dix jours pour tout gagner dans un lieu. Ensuite, réviser rapporte par jour jusqu'à 45 sous dans les trois premières, 30 au pont, au moulin et à l'estrade, 15 dans les deux autres, et 30 au champ. Un examen blanc rapporte jusqu'à 90 sous, et 45 si toutes ses questions sont déjà vues.
- **Ne rien repasser donne 50.** Il n'y a pas de brûlure, donc pas de grosse erreur. Dans les autres jeux, ne rien faire bloque la note.
- **Au tricot, le clavier est plus facile que la souris.** On ne vise pas les ronds, donc leur taille ne joue pas : le tissu, le vêtement et l'outil changent seulement le temps.
- **La note vient du navigateur.** Le serveur vérifie qu'elle est entre 0 et 100, mais quelqu'un pourrait envoyer 100 sans jouer. Cette note vaut maintenant de l'argent, car elle décide du prix de vente. Le nombre de clientes limite le gain, mais pour un vrai service en ligne, il faudrait vérifier la partie côté serveur.
- **L'écran de fin n'explique pas la qualité.** Elle peut être bien plus basse que la moyenne des étapes, sans dire laquelle l'a fait baisser.
- **Les défauts ne connaissent que la note.** Un repassage enregistré avant la règle des grosses erreurs peut montrer une brûlure sans raison. Les traces apparaissent dès qu'une étape est ratée, donc aussi sur un vêtement en cours.
- **Pas de verrou quand on enregistre une note.** `CreationStepController` ne verrouille rien : deux envois au même instant peuvent réussir tous les deux, et la dernière note reste. Le vêtement n'avance que d'une étape, mais la note compte maintenant pour le prix. Il faudra ajouter le même verrou que pour la vente.
- **Le fil ne dépend pas encore des révisions.** La règle « du fil si on a révisé » n'est pas codée.
- **L'étagère ne montre que les tissus.** Le fil et les boutons se voient dans l'onglet « Réserve ».
- **Chaque meuble a une place fixe.** On peut le poser ou le ranger, pas le déplacer dans la pièce.
- **Le bouton « Entrer » est une règle d'affichage.** En tapant `/pont`, `/marche`, `/cafe`, `/bibliotheque`, `/gazette`, `/moulin`, `/estrade`, `/radio`, `/champ`, `/academie`, `/mercerie` ou `/atelier` dans le navigateur, on entre sans marcher. Ça ne donne aucun avantage.
- **Le code du parcours est écrit en dur** dans `village/course.ts` (`COURSE_CODE`). Il faudra le rendre variable quand il y aura plusieurs parcours.
- **Les noms et les textes des lieux sont écrits côté React**, en français. Il faudra les revoir pour un parcours dans une autre langue.
- **Un lieu n'affiche qu'une quête à la fois.** S'il en a plusieurs, seule la première est visible, même si elle est terminée.
- **Le token n'est pas renouvelé.** Il expire au bout d'une heure, et la joueuse doit alors se reconnecter.
