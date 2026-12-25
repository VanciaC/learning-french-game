import type { PlaceId } from '../village/places'
import type { Area, ParticleKind } from './particles'

export type AmbienceId = PlaceId | 'village'

export type Emitter = { kind: ParticleKind; count: number; area: Area }

const area = (x: number, y: number, width: number, height: number): Area => ({ x, y, width, height })

/** Le village mesure 720 pixels de large, et chaque lieu 320. */
export const AMBIENCES: Record<AmbienceId, Emitter[]> = {
  village: [
    { kind: 'smoke', count: 4, area: area(102, 38, 6, 26) },
    { kind: 'glint', count: 6, area: area(250, 20, 28, 370) },
    { kind: 'petal', count: 9, area: area(0, 100, 700, 260) },
    { kind: 'butterfly', count: 1, area: area(20, 320, 180, 60) },
    { kind: 'butterfly', count: 2, area: area(330, 310, 330, 70) },
    { kind: 'note', count: 1, area: area(436, 8, 12, 24) },
  ],
  bridge: [
    { kind: 'glint', count: 9, area: area(66, 6, 180, 256) },
    { kind: 'petal', count: 7, area: area(0, 10, 300, 230) },
  ],
  market: [
    { kind: 'petal', count: 9, area: area(0, 30, 300, 220) },
    { kind: 'butterfly', count: 1, area: area(60, 170, 200, 40) },
  ],
  cafe: [
    { kind: 'steam', count: 4, area: area(216, 50, 8, 20) },
    { kind: 'dust', count: 7, area: area(20, 20, 280, 120) },
  ],
  library: [{ kind: 'dust', count: 12, area: area(95, 8, 135, 72) }],
  gazette: [{ kind: 'dust', count: 7, area: area(226, 10, 84, 60) }],
  mill: [
    { kind: 'leaf', count: 6, area: area(-40, 40, 320, 190) },
    { kind: 'butterfly', count: 2, area: area(20, 170, 280, 50) },
  ],
  stage: [{ kind: 'dust', count: 12, area: area(60, 40, 200, 130) }],
  radio: [{ kind: 'note', count: 2, area: area(20, 0, 80, 26) }],
  field: [
    { kind: 'butterfly', count: 3, area: area(20, 90, 280, 160) },
    { kind: 'leaf', count: 3, area: area(-20, 40, 280, 200) },
  ],
  academy: [
    { kind: 'flame', count: 1, area: area(78, 38, 1, 3) },
    { kind: 'flame', count: 1, area: area(244, 38, 1, 3) },
    { kind: 'dust', count: 8, area: area(10, 8, 300, 80) },
  ],
  shop: [{ kind: 'dust', count: 9, area: area(110, 120, 90, 90) }],
  workshop: [{ kind: 'dust', count: 9, area: area(100, 120, 90, 90) }],
}

/** De nuit, le village a sa propre vie : les lumières clignotent, et ceux qui dorment ronflent. */
const VILLAGE_NIGHT: Emitter[] = [
  { kind: 'smoke', count: 4, area: area(102, 38, 6, 26) },
  { kind: 'glint', count: 9, area: area(250, 20, 28, 370) },
  { kind: 'firefly', count: 10, area: area(10, 300, 210, 90) },
  { kind: 'firefly', count: 8, area: area(330, 300, 370, 90) },
  { kind: 'firefly', count: 4, area: area(14, 206, 92, 56) },
  // Des papillons de nuit autour des lanternes.
  { kind: 'firefly', count: 2, area: area(122, 144, 10, 10) },
  { kind: 'firefly', count: 2, area: area(478, 144, 10, 10) },
  // L'antenne de la radio, et les ampoules de l'estrade.
  { kind: 'beacon', count: 1, area: area(440, 34, 4, 4) },
  { kind: 'bulb', count: 9, area: area(556, 209, 81, 1) },
  { kind: 'note', count: 1, area: area(350, 180, 14, 22) },
  { kind: 'flame', count: 1, area: area(272, 141, 1, 1) },
  // La mercerie et les moutons dorment.
  { kind: 'snore', count: 2, area: area(176, 56, 16, 26) },
  { kind: 'snore', count: 1, area: area(438, 318, 12, 18) },
  { kind: 'snore', count: 1, area: area(494, 314, 12, 18) },
]

/** De nuit, les lucioles sortent près des lieux en plein air. */
const OUTDOORS: AmbienceId[] = ['bridge', 'market', 'mill', 'field']
const FIREFLIES: Emitter = { kind: 'firefly', count: 9, area: area(20, 60, 280, 180) }

export function getEmitters(id: AmbienceId, isNight: boolean): Emitter[] {
  if (isNight && id === 'village') return VILLAGE_NIGHT

  return isNight && OUTDOORS.includes(id) ? [...AMBIENCES[id], FIREFLIES] : AMBIENCES[id]
}
