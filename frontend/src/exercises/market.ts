import odette from '../assets/hosts/odette.png'
import odetteNight from '../assets/hosts/odette-night.png'
import MarketScene from '../components/MarketScene/MarketScene'
import type { ExerciseGame } from './ExerciseGame'

export const MARKET: ExerciseGame = {
  placeId: 'market',
  title: 'Marché aux mots',
  host: { name: 'Odette', job: 'marchande de mots', portrait: odette, nightPortrait: odetteNight },
  story:
    'Ah, tu tombes bien, {name} ! Un coup de vent a mélangé toutes mes ardoises, et je ne retrouve plus mes mots. Ici, on vient chercher le mot juste comme on vient chercher ses pommes. Tu veux bien servir mes clients pendant que je range ?',
  rules: [
    'Chaque client te dit une phrase, mais il lui manque un mot. Choisis la bonne ardoise.',
    'À l’étal bleu, on parle des grands thèmes du DALF, dans un français soigné, et on trouve les mots pour écrire un essai : le verbe juste, le nom qui reprend une idée, la bonne formule. À l’étal orange, on discute entre amis : ces mots-là, garde-les pour l’oral de tous les jours, pas pour l’examen.',
    'Une bonne réponse remplit le panier. Une erreur fait tomber un fruit par terre, et tu lis pourquoi.',
  ],
  night: {
    closed: 'Le marché est plié, mes clients sont rentrés. Reviens demain, j’aurai des mots tout frais !',
    action: 'Préparer l’étal de nuit',
    story: 'Pas un client à cette heure, {name}, donc pas un sou. Mais si tu veux trier les ardoises avec moi pour demain, je ne dis pas non.',
  },
  comments: {
    perfect: 'Pas un panier vide ! {name}, je devrais t’embaucher !',
    good: 'Beau travail ! Il reste un peu de tomate par terre, mais les clients repartent contents.',
    hard: 'Oh là là, mes pauvres tomates ! Relis les corrections, demain ça ira mieux.',
  },
  isSpoken: true,
  Scene: MarketScene,
}
