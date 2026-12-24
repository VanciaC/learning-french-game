const FABRIC_TOLERANCE: Record<string, number> = { cotton: 1.2, linen: 1, merino: 1, silk: 0.75 }
/** Plus le tissu est précieux, plus il file vite entre les doigts. */
const FABRIC_TEMPO: Record<string, number> = { cotton: 0.9, linen: 1, merino: 1.1, silk: 1.2 }
const FALL_OFF = 8

export function getFabricTolerance(fabric: string): number {
  return FABRIC_TOLERANCE[fabric] ?? 1
}

export function getFabricTempo(fabric: string): number {
  return FABRIC_TEMPO[fabric] ?? 1
}

/** Note un écart de 1 (dans la tolérance) à 0 (« fallOff » pixels plus loin). */
export function ratePrecision(distance: number, tolerance: number, fallOff = FALL_OFF): number {
  return Math.min(1, Math.max(0, 1 - (distance - tolerance) / fallOff))
}
