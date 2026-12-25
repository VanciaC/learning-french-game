import solange from '../assets/hosts/solange.png'
import solangeNight from '../assets/hosts/solange-night.png'
import GazetteScene from '../components/GazetteScene/GazetteScene'
import type { ExerciseGame } from './ExerciseGame'

export const GAZETTE: ExerciseGame = {
  placeId: 'gazette',
  title: 'La gazette',
  host: { name: 'Solange', job: 'rédactrice en chef', portrait: solange, nightPortrait: solangeNight },
  story:
    '{name}, tu tombes à pic ! Le journal part à l’imprimerie ce soir, et ma une est vide ! Mes reporters me rapportent des témoignages qui se répondent, jamais une synthèse. Trouve ce qui les relie, ce qui les sépare, et laisse tes opinions au vestiaire. Ici, on rapporte, on ne juge pas.',
  rules: [
    'Lis tous les documents du dossier. Ils parlent du même sujet, mais pas avec le même regard.',
    'Six questions suivent les étapes de la synthèse du DALF : la problématique, l’accord, l’écart, le tri, la reformulation et le plan. Certaines reformulations, tu les écris toi-même, et une grille te dit ce qu’il y manque.',
    'Une synthèse reste neutre : pas d’avis personnel, pas de phrase recopiée, et jamais un document résumé après l’autre.',
    'Une bonne réponse imprime un article à la une. Une erreur fait une tache d’encre, et tu lis pourquoi.',
    'Les articles ont été écrits pour le jeu, et les personnes qui parlent sont inventées. Les chiffres, eux, viennent de sites officiels : le lien est sous chaque explication.',
  ],
  night: {
    closed: 'Le journal est parti à l’imprimerie. Prochaine édition demain matin !',
    action: 'Préparer le numéro de demain',
    story: 'La rédaction est vide, et la caisse aussi. Si tu veux avancer sur les dossiers de demain, garde une lampe allumée et prends ton temps.',
  },
  comments: {
    perfect: 'Une une sans une tache ! On double le tirage, et c’est {name} qui signe l’éditorial.',
    good: 'Ça part à l’imprimerie. Relis les corrections des taches, elles t’aideront pour demain.',
    hard: 'De l’encre partout, mais c’est le métier qui rentre. Relis le dossier avec les corrections.',
  },
  isSpoken: false,
  Scene: GazetteScene,
}
