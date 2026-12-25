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
    'Tout se passe comme au DALF. Un document court : 50 secondes pour lire les questions, une seule écoute, une minute pour finir. Un document long : 3 minutes de lecture, deux écoutes avec 3 minutes entre les deux, puis 5 minutes.',
    'Six questions sur ce que tu as entendu. Sur les documents longs, tu rédiges parfois ta réponse : on te montre ensuite les idées attendues, et tu peux compter juste une idée que tu as dite avec d’autres mots.',
    'Prends un papier et un crayon pour noter les idées pendant l’écoute. Le chrono ne t’empêche jamais de répondre, il te donne le rythme.',
    'Ce sont de vraies voix, avec leurs hésitations, que le texte de l’émission gomme parfois. Trop difficile aujourd’hui ? Tu peux quitter le chrono, ralentir, revenir en arrière ou lire le texte.',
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
