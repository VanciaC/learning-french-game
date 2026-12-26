import type { Volumes } from './SoundBox'

export const DEFAULT_VOLUMES: Volumes = { music: 0.35, effects: 0.5, voices: 1 }

/** Chaque joueuse a ses réglages, sur chaque appareil : baisser le son ne le baisse pas pour la suivante. */
function getKey(playerId: number): string {
  return `volumes-${playerId}`
}

/** Sans compte connecté, le jeu joue au volume normal. */
export function loadVolumes(playerId: number | null): Volumes {
  if (playerId === null) return DEFAULT_VOLUMES

  try {
    return { ...DEFAULT_VOLUMES, ...JSON.parse(localStorage.getItem(getKey(playerId)) ?? '{}') }
  } catch {
    // Un réglage illisible ne doit pas empêcher de jouer.
    return DEFAULT_VOLUMES
  }
}

export function saveVolumes(playerId: number, volumes: Volumes): void {
  localStorage.setItem(getKey(playerId), JSON.stringify(volumes))
}
