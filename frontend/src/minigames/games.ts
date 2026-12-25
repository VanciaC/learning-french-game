import type { ItemCode } from '../shop/goods'
import type { SewingStep } from '../workshop/steps'
import { ButtonsGame } from './buttons/ButtonsGame'
import { CuttingGame } from './cutting/CuttingGame'
import { KnittingGame } from './knitting/KnittingGame'
import type { GameOptions, MiniGame } from './MiniGame'
import { StitchingGame } from './stitching/StitchingGame'
import { IroningGame } from './ironing/IroningGame'
import { EmbroideryGame } from './embroidery/EmbroideryGame'
import { WeavingGame } from './weaving/WeavingGame'

export type GameInfo = {
  goal: string
  controls: string
  /** L'erreur qui bloque la note sous 50. */
  bigMistake: string
  toolCode: ItemCode
  toolEffect: string
  /** Ce que chaque tissu change dans ce jeu, quand il ne joue pas seulement sur la vitesse. */
  fabricNotes?: Record<string, string>
  create: (options: GameOptions) => MiniGame
}

/** Un jeu par étape : TypeScript refuse de compiler s'il en manque un. */
export const GAMES: Record<SewingStep, GameInfo> = {
  cutting: {
    goal: 'Découpe ton tissu en suivant le trait de craie. Plus tu restes dans la bande claire, meilleure est ta note.',
    controls:
      'Pars du rond jaune et suis le trait en gardant le doigt ou la souris appuyés. Tu peux lâcher, puis repartir du rond. Au clavier, utilise les flèches.',
    bigMistake: 'un grand coup de ciseaux loin du trait fait un trou',
    toolCode: 'scissors',
    toolEffect: 'la bande claire autour du trait est un tiers plus large, et tu as un peu plus de temps.',
    create: (options) => new CuttingGame(options),
  },
  stitching: {
    goal: 'Le tissu avance tout seul. Garde la bande claire sous l’aiguille jusqu’au bout.',
    controls:
      'Si la ligne part à droite, appuie sur la moitié droite de l’image ou sur la flèche droite. Si elle part à gauche, fais pareil à gauche. Relâche pour aller tout droit. Le voyant de la machine est vert quand tu es sur la ligne.',
    bigMistake: 'une couture qui reste longtemps loin de la bande s’ouvre',
    toolCode: 'machine',
    toolEffect: 'la bande claire est un tiers plus large, et le tissu avance un peu moins vite.',
    create: (options) => new StitchingGame(options),
  },
  knitting: {
    goal: 'Tricote maille par maille, comme en vrai : pique, enroule le fil, tire la boucle, et lâche la maille.',
    controls:
      'Garde le doigt ou la souris appuyés et guide l’aiguille droite de rond en rond, en un seul geste. Pour une maille envers (le tiret), le tour se fait dans l’autre sens. Au clavier, suis les flèches dessinées dans les ronds. Si tu lâches au milieu ou si tu tardes trop, la maille tombe et file : appuie vite dessus, ou sur la barre d’espace, pour la rattraper.',
    bigMistake: 'avec près d’un tiers des mailles perdues, le tricot est troué',
    toolCode: 'needles',
    toolEffect: 'les ronds sont un tiers plus grands, et tu as un peu plus de temps par maille.',
    create: (options) => new KnittingGame(options),
  },
  buttons: {
    goal: 'L’aiguille va et vient au-dessus du bouton. Pique quand elle passe sur le trou jaune.',
    controls:
      'Appuie n’importe où sur l’image, ou sur la barre d’espace. Pique les trous l’un après l’autre, puis le tissu glisse vers le bouton suivant. La place et la vitesse changent à chaque bouton.',
    bigMistake: 'avec près d’un tiers des trous manqués, les boutons ne tiennent plus',
    toolCode: 'gauge',
    toolEffect: 'les trous jaunes sont un tiers plus grands, et l’aiguille va un peu moins vite.',
    create: (options) => new ButtonsGame(options),
  },
  ironing: {
    goal: 'Repasse chaque pli : chauffe le fer, puis lâche quand la jauge est dans la zone verte.',
    controls:
      'Garde le doigt, la souris ou la barre d’espace appuyés pour chauffer, et relâche pour lever le fer. Pas assez chaud, le pli reste et le vêtement est froissé. Un peu trop chaud, le tissu roussit et tu perds des points. Beaucoup trop chaud, il brûle, et c’est bien plus grave. La zone et la vitesse changent à chaque pli.',
    bigMistake: 'un pli vraiment brûlé, fer beaucoup trop chaud, laisse une trace',
    toolCode: 'iron',
    toolEffect: 'la zone verte est un tiers plus grande, et il chauffe un peu moins vite.',
    create: (options) => new IroningGame(options),
  },
  embroidery: {
    goal: 'Mémorise le motif avant qu’il disparaisse, puis brode-le au point de croix.',
    controls:
      'Appuie sur une case pour y poser une croix, et appuie encore pour l’enlever. Au clavier, déplace-toi avec les flèches et brode avec la barre d’espace. La partie finit quand tu as posé toutes les croix : une croix mal placée coûte des points. Astuce : la moitié droite est le reflet de la gauche.',
    bigMistake: 'avec près d’un tiers du motif raté, on ne le reconnaît plus',
    toolCode: 'hoop',
    toolEffect: 'tu vois le motif presque moitié plus longtemps, et tu as un peu plus de temps pour le broder.',
    create: (options) => new EmbroideryGame(options),
  },
  weaving: {
    goal: 'Tisse en rythme ! Chaque rang est une mesure de musique, et chaque geste joue une note. Si tu tapes juste, c’est toi qui fais la mélodie. Avec la mauvaise pédale, le rang est perdu.',
    controls:
      'Les gestes descendent à droite de l’image. Joue-les quand ils touchent la ligne\u00a0: pédale gauche, peigne au milieu, ou pédale droite. Au clavier, ce sont la flèche gauche, la barre d’espace et la flèche droite. On compte jusqu’à quatre, puis c’est à toi. Gauche et droite n’ont pas le même rythme, et l’air change à chaque partie.',
    bigMistake: 'avec près d’un tiers des gestes ratés, le tissu est troué',
    toolCode: 'wheel',
    toolEffect: 'ton fil est plus régulier. La musique est un peu plus lente, et tu as un tiers de marge en plus à chaque geste.',
    fabricNotes: {
      cotton: 'Coton : tout tombe bien sur les temps. L’idéal pour apprendre.',
      linen: 'Lin : le fil est raide, le peigne donne des coups secs et serrés.',
      merino: 'Mérinos : la laine se balance, comme un air de jazz.',
      silk: 'Soie : ça glisse ! Presque tout tombe entre les temps, et la marge est toute petite.',
    },
    create: (options) => new WeavingGame(options),
  },
}
