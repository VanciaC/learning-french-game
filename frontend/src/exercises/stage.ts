import seraphine from '../assets/hosts/seraphine.png'
import seraphineNight from '../assets/hosts/seraphine-night.png'
import SpeakAloud from '../components/SpeakAloud/SpeakAloud'
import StageScene from '../components/StageScene/StageScene'
import type { ExerciseGame } from './ExerciseGame'

export const STAGE: ExerciseGame = {
  placeId: 'stage',
  title: 'L’estrade',
  host: { name: 'Séraphine', job: 'souffleuse', portrait: seraphine, nightPortrait: seraphineNight },
  story:
    'Chut, {name} ! Je vis sous la scène depuis quarante ans, et je souffle leur texte à ceux qui l’oublient. Ce soir, c’est toi qui montes. Le public est gentil, mais il s’endort vite si on parle mal. Trouve la bonne formule, et tu verras les mains se lever. En cas de trou, je suis là !',
  rules: [
    'Tout ce qu’il faut pour l’exposé du DALF et le débat avec le jury : ouvrir, relier ses idées, nuancer, répondre poliment, éviter les fautes qui s’entendent.',
    'Tu trouves aussi des phrases entre amis, à comprendre ou à redire comme devant un jury.',
    'Une fois la réponse donnée, un micro s’allume : redis-la à voix haute et réécoute-toi. Rien n’est noté ni envoyé.',
    'Chaque réponse s’adresse à une personne du public. Bonne réponse, elle applaudit. Erreur, elle s’endort, et tu lis pourquoi.',
  ],
  night: {
    closed: 'Rideau ! Le public est rentré se coucher. À demain !',
    action: 'Répéter devant une salle vide',
    story: 'Plus personne dans la salle, donc pas de recette ce soir. C’est le meilleur moment pour répéter : si tu te trompes, je serai la seule à le savoir.',
  },
  comments: {
    perfect: 'Toute la salle est debout, {name} ! Je n’ai rien eu à souffler.',
    good: 'Beaux applaudissements ! Relis les corrections, on réveillera les autres demain.',
    hard: 'Ça ronfle un peu dans la salle… Relis les corrections, et on remonte sur scène ensemble.',
  },
  isSpoken: false,
  Practice: SpeakAloud,
  Scene: StageScene,
}
