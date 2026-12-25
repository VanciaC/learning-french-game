import hortense from '../assets/hosts/hortense.png'
import AcademyScene from '../components/AcademyScene/AcademyScene'
import type { ExerciseGame } from './ExerciseGame'

export const ACADEMY: ExerciseGame = {
  placeId: 'academy',
  title: 'L’académie',
  host: { name: 'Hortense', job: 'présidente du jury', portrait: hortense },
  story:
    'Entrez, asseyez-vous, et rangez-moi ce téléphone. Tout le village vous a préparée à ce jour : la radio, la bibliothèque, la gazette, le moulin, l’estrade. Ici, personne ne vous soufflera la réponse. On me dit sévère. Je dis simplement que je crois en vous.',
  rules: [
    'Les quatre épreuves du DALF C1, en 24 questions : comprendre l’oral, comprendre l’écrit, écrire, parler. Compte environ 30 minutes.',
    'Aucune correction pendant l’examen. Tes notes et toutes les explications arrivent à la fin.',
    'Chaque épreuve est notée sur 25. Comme au vrai DALF, il faut 50 sur 100, et au moins 5 à chaque épreuve.',
    'Le jour du vrai examen, tu rédigeras et tu parleras devant un jury. Ici, on vérifie que tu connais la méthode.',
  ],
  comments: {
    perfect: 'Vingt-quatre sur vingt-quatre. Je me lève, et croyez-moi, je ne me lève pas souvent.',
    good: 'C’est du bon travail. Lisez vos corrections, puis passez au champ : vos erreurs vous y attendent.',
    hard: 'Vous n’avez pas échoué, vous avez répété. Relisez tout, reposez-vous, et revenez me voir.',
  },
  isSpoken: false,
  isExam: true,
  Scene: AcademyScene,
}
