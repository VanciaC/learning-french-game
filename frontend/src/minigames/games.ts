import type { ItemCode } from '../shop/goods'
import type { SewingStep } from '../workshop/steps'
import { CuttingGame } from './cutting/CuttingGame'
import { KnittingGame } from './knitting/KnittingGame'
import type { GameOptions, MiniGame } from './MiniGame'
import { StitchingGame } from './stitching/StitchingGame'

export type GameInfo = {
  goal: string
  controls: string
  toolCode: ItemCode
  toolEffect: string
  create: (options: GameOptions) => MiniGame
}

/** Partial : une étape absente d'ici n'a pas encore son mini-jeu. */
export const GAMES: Partial<Record<SewingStep, GameInfo>> = {
  cutting: {
    goal: 'Découpe ton tissu en suivant le trait de craie. Plus tu restes dessus, meilleure est ta note.',
    controls:
      'Pars du rond jaune et suis le trait en gardant le doigt ou la souris appuyés. Tu peux lâcher, puis repartir du rond. Au clavier, utilise les flèches.',
    toolCode: 'scissors',
    toolEffect: 'plus de temps, et plus d’écarts pardonnés.',
    create: (options) => new CuttingGame(options),
  },
  stitching: {
    goal: 'Le tissu avance tout seul. Garde la ligne de couture sous l’aiguille jusqu’au bout.',
    controls:
      'Si la ligne part à droite, appuie sur la moitié droite de l’image ou sur la flèche droite. Si elle part à gauche, fais pareil à gauche. Relâche pour aller tout droit. Le voyant de la machine est vert quand tu es sur la ligne.',
    toolCode: 'machine',
    toolEffect: 'elle avance moins vite et pardonne plus d’écarts.',
    create: (options) => new StitchingGame(options),
  },
  knitting: {
    goal: 'Les mailles arrivent une par une. Tricote chacune au moment où elle passe dans le cadre.',
    controls:
      'Un V est une maille endroit : appuie à gauche de l’image ou sur la flèche gauche. Un tiret est une maille envers : appuie à droite ou sur la flèche droite. Le motif et le rythme changent à chaque partie. Les tissus précieux vont plus vite.',
    toolCode: 'needles',
    toolEffect: 'les mailles arrivent moins vite et tu as plus de marge.',
    create: (options) => new KnittingGame(options),
  },
}
