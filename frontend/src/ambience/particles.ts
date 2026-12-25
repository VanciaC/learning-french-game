export type ParticleKind =
  | 'petal' | 'leaf' | 'dust' | 'smoke' | 'steam' | 'glint' | 'firefly' | 'note' | 'butterfly' | 'flame'
  | 'beacon' | 'bulb' | 'snore'

export type Area = { x: number; y: number; width: number; height: number }

/** Un petit rectangle de couleur, en pixels du décor. */
export type Pixel = { x: number; y: number; width: number; height: number; color: string; opacity: number }

type Moment = {
  /** Entre 0 et 1, différent pour chaque particule : il décale tout. */
  seed: number
  /** Le temps, en secondes. */
  time: number
  area: Area
}

const TURN = Math.PI * 2

/** Où en est une vie qui recommence sans cesse : 0 à la naissance, 1 à la fin. */
function getAge({ seed, time }: Moment, seconds: number): number {
  return (time / seconds + seed) % 1
}

/** Un nombre qui a l'air tiré au sort, mais toujours le même pour les mêmes valeurs. */
function scramble(value: number): number {
  const mixed = Math.sin(value * 12.9898) * 43758.5453

  return mixed - Math.floor(mixed)
}

/** Apparaît puis disparaît en douceur. */
const fade = (age: number) => Math.sin(age * Math.PI)

function box(x: number, y: number, width: number, height: number, color: string, opacity = 1): Pixel {
  return { x: Math.round(x), y: Math.round(y), width, height, color, opacity }
}

/** Tombe en se balançant, poussé par le vent. */
function fall(moment: Moment, seconds: number, wind: number, color: string): Pixel[] {
  const { seed, time, area } = moment
  const age = getAge(moment, seconds)
  const x = area.x + scramble(seed + 1) * area.width + age * wind + Math.sin(time * 1.5 + seed * TURN) * 5
  const isFlat = Math.floor(time * 3 + seed * 10) % 2 === 0

  return [box(x, area.y + age * area.height, isFlat ? 4 : 2, isFlat ? 2 : 3, color, Math.min(1, fade(age) * 2))]
}

function rise(moment: Moment, seconds: number, color: string, size: number): Pixel[] {
  const { seed, time, area } = moment
  const age = getAge(moment, seconds)
  const side = size + Math.floor(age * size)
  const x = area.x + area.width / 2 + Math.sin(time + seed * TURN) * area.width * age

  return [box(x, area.y + area.height * (1 - age), side, side, color, (1 - age) * 0.7)]
}

/** Se promène en rond sans jamais sortir de sa zone. */
function wander({ seed, time, area }: Moment, speed: number): { x: number; y: number } {
  const angle = time * speed + seed * TURN

  return {
    x: area.x + area.width * (0.5 + 0.5 * Math.sin(angle)),
    y: area.y + area.height * (0.5 + 0.5 * Math.sin(angle * 1.7 + seed * 40)),
  }
}

/** Chaque sorte de particule est une fonction du temps : rien à mémoriser d'une image à l'autre. */
export const PARTICLES: Record<ParticleKind, (moment: Moment) => Pixel[]> = {
  petal: (moment) => fall(moment, 9, 24, '#f6b7bf'),
  leaf: (moment) => fall(moment, 7, 60, '#d9a441'),
  smoke: (moment) => rise(moment, 5, '#fffaf0', 4),
  steam: (moment) => rise(moment, 3, '#fffaf0', 1),
  dust: (moment) => {
    const { x, y } = wander(moment, 0.12)

    return [box(x, y, 1, 1, '#fff3c4', fade(getAge(moment, 5)) * 0.8)]
  },
  firefly: (moment) => {
    const { x, y } = wander(moment, 0.2)
    const glow = fade(getAge(moment, 3))

    return [box(x - 1, y - 1, 3, 3, '#f0cf6a', glow * 0.35), box(x, y, 1, 1, '#fff3c4', glow)]
  },
  glint: (moment) => {
    const { seed, time, area } = moment
    const life = Math.floor(time / 3 + seed)
    const x = area.x + scramble(seed + life) * area.width
    const y = area.y + scramble(seed + life + 0.5) * area.height

    return [box(x, y, 5, 1, '#e4f6f5', fade(getAge(moment, 3)) * 0.8)]
  },
  note: (moment) => {
    const { seed, time, area } = moment
    const age = getAge(moment, 4)
    const x = area.x + scramble(seed) * area.width + Math.sin(time * 2 + seed * TURN) * 3
    const y = area.y + area.height * (1 - age)
    const opacity = fade(age)

    return [box(x, y + 4, 2, 2, '#fffaf0', opacity), box(x + 2, y, 1, 5, '#fffaf0', opacity), box(x + 3, y, 1, 2, '#fffaf0', opacity)]
  },
  butterfly: (moment) => {
    const { x, y } = wander(moment, 0.25)
    const color = moment.seed < 0.5 ? '#fffaf0' : '#f0cf6a'
    const isOpen = Math.floor(moment.time * 6 + moment.seed * 10) % 2 === 0
    const wing = isOpen ? 2 : 1

    return [box(x - wing, y - 1, wing, 2, color), box(x, y - 1, 1, 3, '#3a2a2e'), box(x + 1, y - 1, wing, 2, color)]
  },
  flame: ({ seed, time, area }) => {
    const lean = Math.floor(time * 5 + seed * 7) % 3 - 1

    return [box(area.x + lean, area.y - 1, 1, 2, '#fff3c4'), box(area.x, area.y + 1, 1, 2, '#f0cf6a')]
  },
  /** Un feu rouge, au sommet d'une antenne. */
  beacon: ({ time, area: { x, y } }) => {
    if (time % 2 > 1) return []

    return [box(x - 2, y - 2, 8, 8, '#e0584a', 0.3), box(x, y, 4, 4, '#ff8a70')]
  },
  /** Des ampoules à la file, qui s'éteignent chacune leur tour. */
  bulb: ({ seed, time, area }) => {
    const isOff = (Math.floor(time * 2) / 4 + seed * 2.25) % 1 < 0.25

    return isOff ? [box(area.x + Math.floor(seed * 9) * 9, area.y, 2, 2, '#8a6a4a')] : []
  },
  /** Un petit « z » qui monte. */
  snore: (moment) => {
    const { area } = moment
    const age = getAge(moment, 4)
    const size = age < 0.5 ? 3 : 4
    const x = area.x + age * area.width
    const y = area.y + (1 - age) * area.height
    const opacity = fade(age)

    return [
      box(x, y, size, 1, '#fffaf0', opacity),
      ...Array.from({ length: size - 2 }, (_, step) => box(x + size - 2 - step, y + 1 + step, 1, 1, '#fffaf0', opacity)),
      box(x, y + size - 1, size, 1, '#fffaf0', opacity),
    ]
  },
}
