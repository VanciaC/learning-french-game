# Documentation technique

Cette documentation explique comment l'application est construite, à quoi sert chaque fichier, et pourquoi le code est écrit comme ça.

## L'application en cinq lignes

1. Une joueuse crée un compte, et elle est inscrite automatiquement au parcours de français C1 (`fr-c1`).
2. Elle se connecte et reçoit un token, qui prouve son identité à chaque requête.
3. Elle se promène dans un village, où chaque lieu peut proposer une quête.
4. Elle fait des exercices, gagne des sous, puis les dépense à la mercerie et dans son atelier, où elle commence des vêtements, joue le mini-jeu de chaque étape, puis les vend à des clientes.
5. React affiche les pages, Symfony applique les règles, MySQL garde les données.

## Par où commencer

| Je veux… | Je lis… |
| --- | --- |
| Voir comment tout s'emboîte | [architecture.md](architecture.md) |
| Savoir à quoi sert une classe, un composant ou une route | [classes.md](classes.md) |
| Comprendre pourquoi on a codé comme ça | [choix-techniques.md](choix-techniques.md) |
| Comprendre comment l'héroïne se déplace sur la carte | [deplacement.md](deplacement.md) |
| Mettre le jeu en ligne, ou à jour | [deploiement.md](deploiement.md) |
| Installer et lancer le projet | [README du projet](../README.md) |

Pour relire le code vite, le meilleur point de départ est le trajet « afficher les quêtes », dans [architecture.md](architecture.md#le-trajet-dune-requête--afficher-les-quêtes). Il est court, et il traverse presque toutes les couches de l'application. Pour voir les règles du jeu à l'œuvre, lire ensuite [« faire une série d'exercices »](architecture.md#le-trajet-dune-série--six-phrases).
