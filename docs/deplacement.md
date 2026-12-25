# Le déplacement dans le village

Cette page explique, pas à pas, ce qui se passe entre un clic sur un bâtiment et l'arrivée de l'héroïne devant la porte.

## En bref

À dire à l'oral, en trois phrases :

> Chaque bâtiment est un bouton invisible posé sur une image. Quand on clique, une fonction calcule les points où tourner. Un hook envoie ensuite l'héroïne d'un point au suivant, et le CSS fait le mouvement visible.

Pense à un trajet en voiture :

| Fichier | C'est… | Son travail |
| --- | --- | --- |
| `village/places.ts` | la **carte** | Dire où sont les lieux. Que des données, aucun calcul de trajet |
| `village/findRoute.ts` | le **GPS** | Dire par où passer. Il calcule le chemin et ne bouge rien |
| `village/useWalk.ts` | la **conductrice** | Suivre le chemin, étape par étape, dans le temps |

Le CSS s'occupe du mouvement visible : c'est lui qui fait glisser l'image d'un point à l'autre.

```mermaid
flowchart TD
    A["Clic sur un bâtiment"] --> B["VillageMap : onSelect(id)"]
    B --> C["VillagePage : walkTo(porte du lieu)"]
    C --> D["findRoute : les points où tourner"]
    D --> E["nextStep : prochain point et durée"]
    E --> F["React affiche la nouvelle position"]
    F --> G["Le CSS fait glisser l'héroïne"]
    F --> H["Le minuteur attend la fin de l'étape"]
    H -->|"il reste des points"| E
    H -->|"plus de points"| I["Arrêt devant la porte"]
```

## 1. La carte : `places.ts`

Tout est mesuré à la main, en pixels, sur l'image `map.png`, qui fait 720 × 405. `x` se compte depuis la gauche, `y` depuis le haut.

```ts
{ id: 'gazette', name: 'La gazette', …, door: { x: 456, y: LOW_STREET }, area: { x: 412, y: 196, width: 88, height: 69 } }
```

- `door` est la porte : là où l'héroïne s'arrête ;
- `area` est la zone cliquable, posée sur le bâtiment.

Les deux rues sont des hauteurs : `HIGH_STREET = 178` pour celle du haut, `LOW_STREET = 292` pour celle du bas. Toutes les portes sont sur l'une des deux.

**Le code ne « voit » pas le dessin.** Si une maison change de place dans l'image, il faut changer ses nombres ici.

### Pourquoi les clics suivent quand la carte change de taille

`VillageMap` transforme les pixels en pourcentages. Une porte à 360 sur 720 devient « 50 % de la largeur ». Que la carte soit grande ou petite, 50 % reste 50 %.

## 2. Le GPS : `findRoute.ts`

### Les trois nombres

```ts
const RIVER = 262
const LEFT_ALLEY = 124
const RIGHT_ALLEY = 399
```

- `LEFT_ALLEY` et `RIGHT_ALLEY` sont le **milieu** des deux chemins verticaux de l'image. Ils doivent être précis, sinon l'héroïne marcherait dans l'herbe.
- `RIVER` est la **frontière** entre la gauche et la droite. Elle sert seulement à choisir l'allée : à gauche de 262, on prend celle de gauche, sinon celle de droite. Un nombre un peu différent, dans la rivière, donnerait le même résultat.

### Le plan du village

```mermaid
flowchart LR
    HG["Rue du haut, à gauche"] ---|"pont"| HD["Rue du haut, à droite"]
    HG ---|"allée de gauche, x = 124"| BG["Rue du bas, à gauche"]
    HD ---|"allée de droite, x = 399"| BD["Rue du bas, à droite"]
```

Le seul pont est dans la rue du haut. Pour aller du bas à gauche au bas à droite, il faut donc monter, traverser, puis redescendre.

### Le calcul

**Cas simple.** Si les deux portes sont dans la même rue et qu'aucune rivière ne bloque, le chemin est tout droit. Dans la rue du haut, c'est toujours vrai, grâce au pont.

**Autres cas.** Le chemin est fait de trois morceaux mis bout à bout :

| Morceau | Sert à | Vide si… |
| --- | --- | --- |
| `leave` | Rejoindre la rue du haut | on part déjà de la rue du haut |
| `enter` | Redescendre du bon côté | on arrive dans la rue du haut |
| `to` | Aller jusqu'à la porte | jamais |

`alley()` donne toujours une allée de haut en bas. Pour monter, on la lit à l'envers avec `.reverse()`.

À la fin, `keepRealMoves` enlève les points où l'héroïne est déjà. C'est aussi ce qui donne un chemin vide quand on clique sur le lieu où elle se trouve.

## 3. La conductrice : `useWalk.ts`

### Ce qu'elle retient

| Donnée | Sens |
| --- | --- |
| `position` | Le point **vers lequel** elle glisse. Pendant la marche, ce n'est donc pas l'endroit où on la voit |
| `path` | Les points qui restent après celui-là |
| `seconds` | La durée de l'étape en cours. 0 veut dire « à l'arrêt » |
| `facingLeft` | Vrai si elle regarde à gauche. Dans une allée, elle garde sa direction |

### Comment elle avance

1. `walkTo(destination)` demande le chemin à `findRoute`.
2. `nextStep` prend le premier point de `path`, en fait la nouvelle `position`, et calcule la durée : distance ÷ 130 pixels par seconde (`PIXELS_PER_SECOND`).
3. Le `useEffect` attend cette durée avec un `setTimeout`, puis rappelle `nextStep`.
4. Comme `position` a changé, l'effet repart pour l'étape suivante.
5. Quand `path` est vide, `seconds` passe à 0 et tout s'arrête.

Deux détails à connaître :

- **`return () => clearTimeout(timer)`** annule l'ancien minuteur avant d'en lancer un nouveau, ou si la page disparaît, par exemple à la déconnexion. Il n'y a donc jamais deux minuteurs en même temps.
- **`setWalk(nextStep)`** donne à React une fonction, pas une valeur. React l'appelle avec l'état le plus récent. Si on a cliqué ailleurs pendant l'attente, `nextStep` voit bien le nouveau `path`.

### Si on clique ailleurs pendant la marche

`walkTo` remplace seulement `path`. L'héroïne finit son bout de rue, puis prend le nouveau chemin. Elle ne coupe donc jamais à travers l'herbe. Si elle est à l'arrêt, la première étape démarre tout de suite.

### Le bouton « Entrer » attend l'arrivée

Devant la mercerie ou l'atelier, `DialogBox` affiche un bouton. Pendant la marche, il dit « En chemin… » et il est désactivé. À l'arrivée, il devient un lien « Entrer » vers la page du lieu, par exemple `/mercerie`.

`VillagePage` le sait grâce à une seule ligne :

```tsx
arrived={walk.seconds === 0}
```

**Pourquoi pas un `useState` ?** `seconds` dit déjà tout : 0 veut dire « à l'arrêt ». C'est un **état dérivé** : on le calcule à chaque affichage au lieu de le stocker. Avec un `useState` en plus, il faudrait le remettre à faux à chaque départ et à vrai à chaque arrivée. Un oubli, et la porte s'ouvrirait trop tôt.

`seconds` ne vaut jamais 0 entre deux étapes, car `nextStep` enchaîne directement avec la durée suivante. Le bouton ne s'active donc pas à chaque coin de rue.

**Pourquoi un bouton, puis un lien ?** Un lien ne peut pas être désactivé en HTML. Pendant la marche, on affiche donc un vrai bouton désactivé.

Un lieu a ce bouton s'il a un `path` dans `places.ts`. Aujourd'hui, les douze lieux du village en ont un.

### L'héroïne ressort devant la bonne porte

Quand on entre à la mercerie, la page du village disparaît, avec tout ce qu'elle retenait. Au retour, React en crée une nouvelle. Sans rien faire, l'héroïne réapparaîtrait toujours au pont.

Le lien « Village » de la barre du haut transmet donc le lieu quitté :

```tsx
<Link to={path} state={from && { from }}>{label}</Link>
```

`getExits`, dans `village/exits.ts`, trouve ce lieu à partir de l'adresse de la page : aucune page n'a besoin de le dire.

`state` est une petite donnée attachée à la navigation. Elle n'apparaît pas dans l'adresse. `VillagePage` la lit avec `useLocation` :

```tsx
const start: PlaceId = location.state?.from ?? START
```

S'il n'y a pas de `from`, par exemple à la connexion, on part du pont. `start` sert deux fois : pour le lieu choisi et pour la position de l'héroïne. Les deux sont donc toujours d'accord.

**Pourquoi pas dans l'adresse, comme `/?from=shop` ?** Ce serait visible, et on pourrait partager ce lien par erreur. Ici, l'information ne sert qu'à ce retour.

## Un exemple complet : du marché à la gazette

Les deux portes sont dans la rue du bas, de chaque côté de la rivière : `(178, 292)` et `(456, 292)`.

`findRoute` renvoie cinq points, et `useWalk` les parcourt :

| Étape | Va vers | Morceau | Distance | Durée |
| --- | --- | --- | --- | --- |
| 1 | `(124, 292)` | `leave` | 54 | 0,42 s |
| 2 | `(124, 178)` | `leave` | 114 | 0,88 s |
| 3 | `(399, 178)`, par le pont | `enter` | 275 | 2,12 s |
| 4 | `(399, 292)` | `enter` | 114 | 0,88 s |
| 5 | `(456, 292)`, la porte | `to` | 57 | 0,44 s |

Après l'étape 5, `path` est vide : `seconds` passe à 0, et l'héroïne s'arrête.

## Où modifier quoi

| Je veux… | Je change… |
| --- | --- |
| Ajouter un lieu | `PlaceId` et `PLACES` dans `places.ts`, et l'image. S'il doit proposer des quêtes, aussi l'enum `Place` et une activité côté PHP |
| Déplacer un bâtiment | `door` et `area` dans `places.ts`, et l'image |
| Ajouter une rue, une allée ou un pont | `findRoute.ts` et ses tests |
| Permettre d'entrer dans un lieu | `path` dans `places.ts`, et une route dans `App.tsx` |
| Changer la vitesse | `PIXELS_PER_SECOND` dans `useWalk.ts` |
| Changer le lieu de départ | `START` dans `VillagePage.tsx`. Après une visite, c'est le lieu quitté qui compte |
| Redessiner la carte | Remesurer tous les nombres de `places.ts` et de `findRoute.ts` |

## Questions qu'on peut te poser

**Pourquoi trois fichiers ?** Chacun a une seule raison de changer : la carte, le chemin ou la marche. C'est le « S » de SOLID.

**Pourquoi `findRoute` n'est pas dans le hook ?** C'est une fonction pure : les mêmes points donnent toujours le même chemin. On peut la tester sans écran ni React.

**Pourquoi pas Dijkstra ?** Il n'y a qu'un chemin possible entre deux lieux, donc quelques conditions suffisent. La réponse complète est dans [choix-techniques.md](choix-techniques.md#un-itinéraire-simple-sans-dijkstra).

**Pourquoi le CSS, et pas React image par image ?** React donne l'arrivée et la durée, une fois par étape. Sinon, il faudrait redessiner des dizaines de fois par seconde.

**Comment c'est testé ?** `findRoute.test.ts` vérifie quatre trajets : tout droit, par une allée, par le pont, et déjà arrivée. `useWalk.test.ts` vérifie la marche avec de fausses horloges, donc sans attendre pour de vrai : l'héroïne s'arrête à la porte, et finit son bout de rue si on clique ailleurs. `VillagePage.test.tsx` vérifie qu'un clic affiche la bonne quête, et que « Entrer » n'apparaît qu'à l'arrivée.

**Et pour les personnes gênées par les animations ?** Le CSS respecte le réglage `prefers-reduced-motion` : l'héroïne passe d'un point à l'autre sans glisser, et les marqueurs ne bougent plus.
