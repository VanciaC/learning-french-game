import firmin from '../assets/hosts/firmin.png'
import MillScene from '../components/MillScene/MillScene'
import type { ExerciseGame } from './ExerciseGame'

export const MILL: ExerciseGame = {
  placeId: 'mill',
  title: 'Moulin à idées',
  host: { name: 'Firmin', job: 'meunier', portrait: firmin },
  story:
    'Bien le bonjour, {name} ! Le vent est tombé depuis trois jours, et on m’apporte des idées brutes, pleines de cailloux. Une idée, c’est comme le grain : tant qu’elle n’est pas moulue, on ne peut rien en faire. Trouve le mot précis, chasse les faux arguments, et mes ailes repartiront. Avec de bonnes idées, je fais du bon pain !',
  rules: [
    'Tout ce qu’il faut pour l’essai du DALF : le verbe juste, le nom qui reprend une idée, les formules, le ton soigné, le rôle de chaque phrase et les raisonnements qui ne tiennent pas.',
    'Parfois tu complètes une phrase, parfois tu réponds à une question sur un petit extrait.',
    'Une bonne réponse fait tourner les ailes et remplit un sac de farine. Une erreur arrête le moulin, le sac se perce, et tu lis pourquoi.',
  ],
  night: {
    closed: 'Le vent est tombé, et mes ailes se reposent. Reviens demain !',
    action: 'Moudre à la main',
    story: 'Sans vent, le moulin ne rapporte rien. Mais une idée, ça se moud aussi à la main. C’est plus lent, et ça muscle !',
  },
  comments: {
    perfect: 'Six beaux sacs, {name} ! Avec ça, tu peux nourrir un essai entier.',
    good: 'Bonne mouture ! Passe un coup de balai sur la farine, et relis les corrections.',
    hard: 'Il reste des cailloux dans la farine… Relis les corrections, on moudra mieux au prochain coup de vent.',
  },
  isSpoken: false,
  Scene: MillScene,
}
