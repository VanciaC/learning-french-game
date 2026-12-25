import rosalie from '../assets/hosts/rosalie.png'
import RadioScene from '../components/RadioScene/RadioScene'
import type { ExerciseGame } from './ExerciseGame'

export const RADIO: ExerciseGame = {
  placeId: 'radio',
  title: 'Radio du village',
  host: { name: 'Rosalie', job: 'preneuse de son', portrait: rosalie },
  story:
    '{name} ! L’orage a renversé mes archives, et plus une bobine n’a son étiquette ! Je ne peux pas repasser une émission sans savoir ce qu’on y dit. Prête-moi ton oreille : écoute, réponds, et je range. Ici, les gens parlent comme dans la vie, avec leurs raccourcis et leurs expressions.',
  rules: [
    'Écoute l’émission avant de lire les questions. Tu peux la relancer, ou la passer plus lentement.',
    'Six questions, comme à l’épreuve orale du DALF : le sujet, l’opinion, un détail, le ton, une expression, et ce qu’on comprend entre les mots.',
    'Le texte s’affiche à la fin, pour relire ce que tu as entendu. Si tu ne peux pas écouter, un bouton le montre tout de suite.',
    'Une bonne réponse range une bobine. Une erreur emmêle la bande, et tu lis pourquoi.',
  ],
  night: {
    closed: 'L’antenne est coupée jusqu’à demain. Bonne nuit, chers auditeurs !',
    action: 'Rester après l’antenne',
    story: 'On n’émet plus, alors la nuit n’est pas payée. Mais le studio est à nous : prends un casque, on réécoute les bandes.',
  },
  comments: {
    perfect: 'Quelle oreille, {name} ! Six bobines rangées, on repasse l’émission ce soir.',
    good: 'Bien entendu ! Réécoute avec le texte sous les yeux, ça aide pour les bandes emmêlées.',
    hard: 'Ça grésille encore un peu… Réécoute plus lentement en suivant le texte, l’oreille se fait vite.',
  },
  isSpoken: false,
  Scene: RadioScene,
}
