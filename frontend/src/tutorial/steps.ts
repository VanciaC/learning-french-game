import type { TutorialProgress, TutorialStepId } from '../types/Tutorial'
import type { PlaceId } from '../village/places'

export type TutorialStep = {
  id: TutorialStepId
  title: string
  text: string
  placeId: PlaceId
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'learn',
    title: 'Gagne tes premiers sous',
    text: 'Entre au pont et complète six phrases. Chaque bonne réponse rapporte.',
    placeId: 'bridge',
  },
  {
    id: 'supply',
    title: 'Achète du tissu et du fil',
    text: 'Rayon « Fils et tissus » : un coupon de coton et une bobine suffisent pour un chouchou. Pas assez de sous ? Refais une série.',
    placeId: 'shop',
  },
  {
    id: 'sew',
    title: 'Couds ton premier chouchou',
    text: 'Dans ton atelier, ouvre l’onglet « Couture », choisis le chouchou, puis joue chaque étape.',
    placeId: 'workshop',
  },
  {
    id: 'sell',
    title: 'Vends-le à une cliente',
    text: 'Dans l’atelier, ouvre l’onglet « Vêtements ». Une première cliente t’attend déjà, puis une autre vient tous les 50 sous gagnés en français.',
    placeId: 'workshop',
  },
]

/** La première étape pas encore faite, ou undefined quand tout est fini. */
export function getNextStep(progress: TutorialProgress): TutorialStep | undefined {
  return TUTORIAL_STEPS.find(({ id }) => !progress[id])
}
