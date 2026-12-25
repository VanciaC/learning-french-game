import basile from '../assets/hosts/basile.png'
import basileNight from '../assets/hosts/basile-night.png'
import BridgeScene from '../components/BridgeScene/BridgeScene'
import type { ExerciseGame } from './ExerciseGame'

export const BRIDGE: ExerciseGame = {
  placeId: 'bridge',
  title: 'Pont des connecteurs',
  host: { name: 'Basile', job: 'charpentier', portrait: basile, nightPortrait: basileNight },
  story:
    'Te voilà, {name} ! Cette nuit, la rivière a emporté mon pont, et la moitié du village est coincée de l’autre côté. J’ai du bois, j’ai des clous… mais ici, un pont ne tient que si les idées se suivent. Trouve-moi les bons mots de liaison, je m’occupe des planches.',
  rules: [
    'Chaque phrase a perdu son connecteur. Choisis celui qui relie bien les deux idées.',
    'Regarde le sens (cause, conséquence, opposition, condition) et le verbe qui suit : le subjonctif est un bon indice.',
    'Une bonne réponse pose une planche solide. Une erreur pose une planche rafistolée, et tu lis pourquoi.',
  ],
  night: {
    closed: 'Je range mes outils, on n’y voit plus rien. Le pont rouvre demain matin !',
    action: 'Clouer à la lanterne',
    story: 'Encore là, {name} ? Les passants dorment, alors personne ne te paiera. Mais les planches, elles, attendent toujours. Tiens, prends ma lanterne.',
  },
  comments: {
    perfect: 'Ça, {name}, c’est du solide ! On pourrait y faire passer une charrette.',
    good: 'Tu es {passée|passé}, malgré quelques planches rafistolées. Je repasserai avec mon marteau.',
    hard: 'Ouh là, ça a tangué ! Relis les corrections, et on le retape ensemble.',
  },
  isSpoken: false,
  Scene: BridgeScene,
}
