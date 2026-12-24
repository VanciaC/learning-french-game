const FABRIC_TOLERANCE: Record<string, number> = { cotton: 1.2, linen: 1, merino: 1, silk: 0.75 }
const FALL_OFF = 8

export function getFabricTolerance(fabric: string): number {
  return FABRIC_TOLERANCE[fabric] ?? 1
}

/** Note un écart de 1 (dans la tolérance) à 0 (huit pixels plus loin). */
export function ratePrecision(distance: number, tolerance: number): number {
  return Math.min(1, Math.max(0, 1 - (distance - tolerance) / FALL_OFF))
}
