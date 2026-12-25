import type { Volumes } from './SoundBox'

const KEY = 'volumes'
const DEFAULT: Volumes = { music: 0.35, effects: 0.5 }

/** Le volume dépend de l'appareil, pas du compte : on le garde dans le navigateur. */
export function loadVolumes(): Volumes {
  const saved = localStorage.getItem(KEY)

  return saved ? JSON.parse(saved) : DEFAULT
}

export function saveVolumes(volumes: Volumes): void {
  localStorage.setItem(KEY, JSON.stringify(volumes))
}
