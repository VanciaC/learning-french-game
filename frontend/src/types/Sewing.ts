import type { ColorCode } from '../shop/colors'
import type { SewingStep } from '../workshop/steps'

export type Pattern = {
  id: number
  code: string
  name: string
  spools: number
  steps: SewingStep[]
  lockedBy: string | null
}

/** Tout ce qu'il faut savoir pour dessiner un vêtement. */
export type Garment = {
  pattern: string
  fabric: string
  color: ColorCode
  accentColor: ColorCode | null
  threadColor: ColorCode
}

export type Creation = Garment & {
  id: number
  name: string
  steps: SewingStep[]
  /** null quand le vêtement est fini. */
  currentStep: SewingStep | null
  /** La moyenne des étapes, null tant qu'il en reste. */
  quality: number | null
}
