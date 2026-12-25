export type TutorialStepId = 'learn' | 'supply' | 'sew' | 'sell'

/** Pour chaque étape : est-elle faite ? */
export type TutorialProgress = Record<TutorialStepId, boolean>
