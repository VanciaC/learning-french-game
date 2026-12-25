import marius from '../assets/hosts/marius.png'
import mariusNight from '../assets/hosts/marius-night.png'
import CafeScene from '../components/CafeScene/CafeScene'
import type { ExerciseGame } from './ExerciseGame'

export const CAFE: ExerciseGame = {
  placeId: 'cafe',
  title: 'Café des expressions',
  host: { name: 'Marius', job: 'patron du café', portrait: marius, nightPortrait: mariusNight },
  story:
    'Entre, {name}, entre ! Mon serveur m’a posé un lapin, et la salle est pleine. Le souci, c’est que mes habitués ne parlent qu’en expressions. Si tu les comprends, ils commandent. Sinon, ils se vexent. Tu prends le plateau ?',
  rules: [
    'Un habitué te parle. Si une expression est soulignée, choisis ce qu’elle veut dire. S’il manque un mot, retrouve-le.',
    'Ne traduis pas mot à mot : aide-toi de la phrase autour. L’explication te dit ensuite avec qui utiliser l’expression.',
    'Une bonne réponse, et la tasse arrive bien chaude. Une erreur la renverse sur la nappe, et tu lis pourquoi.',
  ],
  night: {
    closed: 'On ferme ! Les chaises sont déjà sur les tables. À demain !',
    action: 'Aider à la fermeture',
    story: 'Les habitués sont rentrés, et la caisse est vide. Reste si tu veux, {name} : on révise leurs expressions en essuyant les verres.',
  },
  comments: {
    perfect: 'Pas une goutte à côté, {name} ! Les habitués te réclament déjà pour demain.',
    good: 'Joli service ! Une nappe à laver, mais la salle est contente.',
    hard: 'Aïe, mes nappes ! Relis les corrections, et reviens : le café sera encore chaud.',
  },
  isSpoken: true,
  Scene: CafeScene,
}
