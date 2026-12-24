import type { ItemCode } from '../shop/goods'
import type { SewingStep } from '../workshop/steps'
import { CuttingGame } from './cutting/CuttingGame'
import type { GameOptions, MiniGame } from './MiniGame'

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
}
