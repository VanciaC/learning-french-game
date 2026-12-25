import seraphine from '../assets/hosts/seraphine.png'
import StageScene from '../components/StageScene/StageScene'
import type { ExerciseGame } from './ExerciseGame'

export const STAGE: ExerciseGame = {
  placeId: 'stage',
  title: 'L’estrade',
  host: { name: 'Séraphine', job: 'souffleuse', portrait: seraphine },
  story:
    'Chut ! Je vis sous la scène depuis quarante ans, et je souffle leur texte à ceux qui l’oublient. Ce soir, c’est toi qui montes. Le public est gentil, mais il s’endort vite si on parle mal. Trouve la bonne formule, et tu verras les mains se lever. En cas de trou, je suis là !',
  rules: [
    'Tout ce qu’il faut pour l’exposé du DALF et le débat avec le jury : ouvrir, relier ses idées, nuancer, répondre poliment, éviter les fautes qui s’entendent.',
    'Tu trouves aussi des phrases entre amis, à comprendre ou à redire comme devant un jury.',
    'Chaque réponse s’adresse à une personne du public. Bonne réponse, elle applaudit. Erreur, elle s’endort, et tu lis pourquoi.',
  ],
  comments: {
    perfect: 'Toute la salle est debout ! Je n’ai rien eu à souffler.',
    good: 'Beaux applaudissements ! Relis les corrections, on réveillera les autres demain.',
    hard: 'Ça ronfle un peu dans la salle… Relis les corrections, et on remonte sur scène ensemble.',
  },
  isSpoken: false,
  Scene: StageScene,
}
