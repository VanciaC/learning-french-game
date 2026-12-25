import colette from '../assets/hosts/colette.png'
import coletteNight from '../assets/hosts/colette-night.png'
import LibraryScene from '../components/LibraryScene/LibraryScene'
import { LESSONS_PATH } from '../lessons/lessons'
import type { ExerciseGame } from './ExerciseGame'

export const LIBRARY: ExerciseGame = {
  placeId: 'library',
  title: 'La bibliothèque',
  host: { name: 'Colette', job: 'bibliothécaire', portrait: colette, nightPortrait: coletteNight },
  story:
    'Chut, doucement, {name}… Virgule, mon chat, a dormi sur le fichier, et plus un seul livre n’est à sa place. Pour ranger un texte, il faut l’avoir vraiment compris : ce qu’il dit, et surtout ce qu’il ne dit pas. Tu m’aides ? Moi, je tiens le chat.',
  rules: [
    'Tu tires un texte au hasard : une page courte et très travaillée, ou un vrai article de chercheur, de 1 200 à 1 900 mots, comme à l’épreuve écrite du DALF.',
    'Lis-le en entier avant de répondre, en regardant d’abord les intertitres. Il reste sous tes yeux jusqu’à la fin. À l’examen, tu aurais 50 minutes pour un texte de cette longueur.',
    'Six questions : l’idée principale, un détail, un sous-entendu, le ton, un mot en contexte, la construction du texte. Pour les articles, tu rédiges certaines réponses avec tes mots, puis tu vois les idées attendues.',
    'Une bonne réponse remet un livre debout sur l’étagère. Une erreur le laisse couché, et tu lis quel passage donnait la solution.',
  ],
  night: {
    closed: 'La bibliothèque est fermée. Même Virgule dort. Reviens demain !',
    action: 'Lire à la bougie',
    story: 'Chut… Officiellement, c’est fermé, et je ne peux rien te payer. Mais je n’ai jamais su refuser une bougie à quelqu’un qui veut lire.',
  },
  comments: {
    perfect: 'Tout est debout, et par ordre alphabétique ! Même Virgule est impressionné, {name}.',
    good: 'L’étagère a fière allure. Relis les passages des livres couchés, ils t’attendent.',
    hard: 'Ce texte-là était coriace. Relis-le tranquillement avec les corrections : la seconde lecture dit toujours plus.',
  },
  isSpoken: false,
  door: { path: LESSONS_PATH, label: 'Le rayon des leçons' },
  Scene: LibraryScene,
}
