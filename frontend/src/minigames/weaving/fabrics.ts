export type Feel = {
  /** Multiplie la vitesse de la navette selon le chemin fait, de 0 (départ) à 1 (zone verte). */
  getPace: (ratio: number) => number
  /** L'épaisseur des fils, en pixels. */
  thread: number
}

/** Chaque tissu a son caractère : ce n'est pas seulement plus ou moins vite. */
const FEELS: Record<string, Feel> = {
  /** Régulier du début à la fin. */
  cotton: { getPace: () => 1, thread: 2 },
  /** Raide : la navette avance par à-coups. */
  linen: { getPace: (ratio) => 1 + 0.6 * Math.sin(ratio * 6 * Math.PI), thread: 2 },
  /** Duveteux : la navette s'accroche au milieu, puis repart d'un coup. */
  merino: { getPace: (ratio) => (ratio > 0.4 && ratio < 0.6 ? 0.35 : 1.25), thread: 3 },
  /** Glissant : la navette part doucement et accélère jusqu'au bout. */
  silk: { getPace: (ratio) => 0.6 + 0.75 * ratio, thread: 1 },
}

export function getFeel(fabric: string): Feel {
  return FEELS[fabric] ?? FEELS.cotton
}
