import firmin from '../assets/hosts/firmin.png'
import firminNight from '../assets/hosts/firmin-night.png'
import MillScene from '../components/MillScene/MillScene'
import type { ExerciseGame } from './ExerciseGame'

export const MILL: ExerciseGame = {
  placeId: 'mill',
  title: 'Moulin à idées',
  host: { name: 'Firmin', job: 'meunier', portrait: firmin, nightPortrait: firminNight },
  story:
    'Bien le bonjour, {name} ! On m’apporte des idées brutes, pleines de cailloux, et on voudrait en faire un essai. Une idée, c’est comme le grain : tant qu’elle n’est pas moulue, on ne peut rien en faire. Aide-moi à bâtir ces essais, étape par étape, et mes ailes repartiront. Avec de bonnes idées, je fais du bon pain !',
  rules: [
    'Ici, tu apprends à construire l’essai du DALF. Un sujet, six étapes : la question, le plan, un argument, son exemple, la concession et la conclusion.',
    'Les quatre premières étapes se choisissent. Les deux dernières, tu les écris toi-même, en une ou deux phrases, et une grille te dit ce qu’il y manque.',
    'À côté du moulin, ta feuille se remplit : à la fin, tu as le squelette d’un essai entier. À l’examen, il faudra en écrire au moins 250 mots.',
    'Parfois, je te donne plutôt de petits raisonnements à trier : à toi de voir à quoi sert une phrase, ou pourquoi un argument ne tient pas.',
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
