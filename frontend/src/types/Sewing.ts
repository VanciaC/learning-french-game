import type { ColorCode } from '../shop/colors'
import type { SewingStep } from '../workshop/steps'

export type Pattern = {
  id: number
  code: string
  name: string
  spools: number
  /** 0 pour un modèle sans boutons. */
  buttons: number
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
  /** null quand le vêtement n'a pas de boutons. */
  buttonColor: ColorCode | null
}

export type Creation = Garment & {
  id: number
  name: string
  steps: SewingStep[]
  /** Une note par étape terminée, dans l'ordre de steps. */
  scores: number[]
  /** null quand le vêtement est fini. */
  currentStep: SewingStep | null
  /** La moyenne des étapes, null tant qu'il en reste. */
  quality: number | null
  materialsValue: number
  /** null tant que le vêtement n'est pas fini. */
  price: number | null
}

/** Les vêtements de la joueuse, et le nombre qu'elle peut garder en cours. */
export type CreationStore = {
  capacity: number
  /** Les clientes qui attendent : chacune achète un vêtement. */
  clients: number
  /** null quand tout est acheté : il vient toujours une cliente. */
  coinsBeforeNextClient: number | null
  creations: Creation[]
}

/** Ce que le serveur répond après une vente. */
export type SaleReceipt = {
  price: number
  coins: number
  clients: number
}
