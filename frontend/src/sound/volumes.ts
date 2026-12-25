import type { Volumes } from './SoundBox'

const KEY = 'volumes'
const DEFAULT: Volumes = { music: 0.35, effects: 0.5 }

/** Le volume dépend de l'appareil, pas du compte : on le garde dans le navigateur. */
export function loadVolumes(): Volumes {
  try {
    return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    // Un réglage illisible ne doit pas empêcher de jouer.
    return DEFAULT
  }
}

export function saveVolumes(volumes: Volumes): void {
  localStorage.setItem(KEY, JSON.stringify(volumes))
}
