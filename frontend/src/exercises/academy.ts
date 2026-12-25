import hortense from '../assets/hosts/hortense.png'
import hortenseNight from '../assets/hosts/hortense-night.png'
import AcademyScene from '../components/AcademyScene/AcademyScene'
import type { ExerciseGame } from './ExerciseGame'

export const ACADEMY: ExerciseGame = {
  placeId: 'academy',
  title: 'L’académie',
  host: { name: 'Hortense', job: 'présidente du jury', portrait: hortense, nightPortrait: hortenseNight },
  story:
    'Entrez, {name}, asseyez-vous, et rangez-moi ce téléphone. Tout le village vous a {préparée|préparé} à ce jour : la radio, la bibliothèque, la gazette, le moulin, l’estrade. Ici, personne ne vous soufflera la réponse. On me dit sévère. Je dis simplement que je crois en vous.',
  rules: [
    'Les quatre épreuves du DALF C1 : comprendre l’oral, comprendre l’écrit, écrire, parler. Compte 30 minutes de questions, plus le temps de ton essai.',
    'L’essai s’écrit sans aide, en 250 mots au moins. À la fin, tu le compares à un essai modèle, et tu te notes avec la grille du DALF.',
    'Aucune correction pendant l’examen. Tes notes et toutes les explications arrivent à la fin.',
    'Chaque épreuve est notée sur 25. Comme au vrai DALF, il faut 50 sur 100, et au moins 5 à chaque épreuve.',
    'Le jour du vrai examen, tu parleras devant un jury. Ici, les questions d’oral vérifient ta méthode. Pour parler vraiment, va sur l’estrade.',
  ],
  night: {
    closed: 'Un examen par jour, pas davantage. Votre copie est rendue, relisez vos corrections. Je prépare un autre sujet pour demain.',
    action: 'Composer aux bougies',
    story: 'Vous venez à cette heure-ci ? Soit. Les bougies sont allumées, et votre examen du jour vous attend encore. Il compte comme en plein jour, bourse comprise.',
  },
  comments: {
    perfect: 'Pas une faute, {name}. Je me lève, et croyez-moi, je ne me lève pas souvent.',
    good: 'C’est du bon travail. Lisez vos corrections, puis passez au champ : vos erreurs vous y attendent.',
    hard: 'Vous n’avez pas échoué, vous avez répété. Relisez tout, reposez-vous, et revenez me voir.',
  },
  isSpoken: false,
  isExam: true,
  Scene: AcademyScene,
}
