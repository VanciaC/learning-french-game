import type { ItemCode } from '../shop/goods'
import type { SewingStep } from '../workshop/steps'
import { ButtonsGame } from './buttons/ButtonsGame'
import { CuttingGame } from './cutting/CuttingGame'
import { KnittingGame } from './knitting/KnittingGame'
import type { GameOptions, MiniGame } from './MiniGame'
import { StitchingGame } from './stitching/StitchingGame'
import { IroningGame } from './ironing/IroningGame'
import { EmbroideryGame } from './embroidery/EmbroideryGame'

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
    goal: 'Découpe ton tissu en suivant le trait de craie. Plus tu restes dans la bande claire, meilleure est ta note.',
    controls:
      'Pars du rond jaune et suis le trait en gardant le doigt ou la souris appuyés. Tu peux lâcher, puis repartir du rond. Au clavier, utilise les flèches.',
    toolCode: 'scissors',
    toolEffect: 'la bande claire autour du trait est presque deux fois plus large, et tu as plus de temps.',
    create: (options) => new CuttingGame(options),
  },
  stitching: {
    goal: 'Le tissu avance tout seul. Garde la bande claire sous l’aiguille jusqu’au bout.',
    controls:
      'Si la ligne part à droite, appuie sur la moitié droite de l’image ou sur la flèche droite. Si elle part à gauche, fais pareil à gauche. Relâche pour aller tout droit. Le voyant de la machine est vert quand tu es sur la ligne.',
    toolCode: 'machine',
    toolEffect: 'la bande claire est presque deux fois plus large, et le tissu avance moins vite.',
    create: (options) => new StitchingGame(options),
  },
  knitting: {
    goal: 'Les mailles arrivent une par une. Tricote chacune au moment où elle passe dans le cadre.',
    controls:
      'Un V est une maille endroit : appuie à gauche de l’image ou sur la flèche gauche. Un tiret est une maille envers : appuie à droite ou sur la flèche droite. Le motif et le rythme changent à chaque partie. Les tissus précieux vont plus vite.',
    toolCode: 'needles',
    toolEffect: 'le cadre est plus large, et les mailles arrivent moins vite.',
    create: (options) => new KnittingGame(options),
  },
  buttons: {
    goal: 'L’aiguille va et vient au-dessus du bouton. Pique quand elle passe sur le trou jaune.',
    controls:
      'Appuie n’importe où sur l’image, ou sur la barre d’espace. Pique les trous l’un après l’autre, puis le tissu glisse vers le bouton suivant. La place et la vitesse changent à chaque bouton.',
    toolCode: 'gauge',
    toolEffect: 'les trous jaunes sont plus grands, et l’aiguille va moins vite.',
    create: (options) => new ButtonsGame(options),
  },
  ironing: {
    goal: 'Repasse chaque pli : chauffe le fer, puis lâche quand la jauge est dans la zone verte.',
    controls:
      'Garde le doigt, la souris ou la barre d’espace appuyés pour chauffer, et relâche pour lever le fer. Pas assez chaud, le pli reste. Trop chaud, le tissu brûle. La zone et la vitesse changent à chaque pli.',
    toolCode: 'iron',
    toolEffect: 'la zone verte est presque deux fois plus grande, et il chauffe moins vite.',
    create: (options) => new IroningGame(options),
  },
  embroidery: {
    goal: 'Mémorise le motif avant qu’il disparaisse, puis brode-le au point de croix.',
    controls:
      'Appuie sur une case pour y poser une croix, et appuie encore pour l’enlever. Au clavier, déplace-toi avec les flèches et brode avec la barre d’espace. La partie finit quand tu as posé toutes les croix : une croix mal placée coûte des points. Astuce : la moitié droite est le reflet de la gauche.',
    toolCode: 'hoop',
    toolEffect: 'tu vois le motif presque deux fois plus longtemps, et tu as plus de temps pour le broder.',
    create: (options) => new EmbroideryGame(options),
  },
}
