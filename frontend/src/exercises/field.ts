import gaspard from '../assets/hosts/gaspard.png'
import gaspardNight from '../assets/hosts/gaspard-night.png'
import FieldScene from '../components/FieldScene/FieldScene'
import { LESSONS_PATH } from '../lessons/lessons'
import type { ExerciseGame } from './ExerciseGame'

export const FIELD: ExerciseGame = {
  placeId: 'field',
  title: 'Champ des révisions',
  host: { name: 'Gaspard', job: 'jardinier', portrait: gaspard, nightPortrait: gaspardNight },
  story:
    'Le vent emporte tout, au village, même les erreurs. Elles se posent dans mon champ, et elles prennent racine ! Ne fais pas cette tête, {name} : une erreur, c’est une graine. Si on ne s’en occupe pas, ça donne de la mauvaise herbe. Mais si tu la reprends à temps, regarde un peu ce que ça donne.',
  rules: [
    'Chaque pousse est une question que tu as ratée quelque part dans le village. Les plus anciennes reviennent en premier.',
    'Si la question porte sur un texte ou une émission, tu le retrouves au-dessus du champ.',
    'Une bonne réponse donne une récolte, et la question quitte le champ. Une erreur laisse l’herbe pousser, et elle reviendra.',
  ],
  night: {
    closed: 'La nuit tombe, on ne voit plus la mauvaise herbe. Reviens demain !',
    action: 'Jardiner au clair de lune',
    story: 'Personne n’achète de légumes à cette heure-ci. Mais la lune éclaire bien, et une erreur reprise ce soir ne repoussera pas demain.',
  },
  comments: {
    perfect: 'Tout est récolté, {name} ! Ces erreurs-là, tu ne les feras plus.',
    good: 'Belle récolte ! Le reste repoussera, on s’en occupera la prochaine fois.',
    hard: 'La terre est dure aujourd’hui. Relis les corrections, elles sont ton arrosoir.',
  },
  isSpoken: false,
  isReview: true,
  nothingToDo: 'Rien à désherber aujourd’hui, {name} ! Tu n’as pas d’erreur qui traîne. Va jouer dans le village, je garde un œil sur le champ.',
  door: { path: LESSONS_PATH, label: 'Relire une leçon avant' },
  Scene: FieldScene,
}
