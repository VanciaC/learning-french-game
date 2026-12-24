export const STEP_NAMES = {
  cutting: 'Coupe',
  stitching: 'Piqûre',
  knitting: 'Tricot',
  embroidery: 'Broderie',
  buttons: 'Boutons',
  ironing: 'Repassage',
  weaving: 'Tissage',
} as const

export type SewingStep = keyof typeof STEP_NAMES

export function listSteps(steps: SewingStep[]): string {
  return steps.map((step) => STEP_NAMES[step]).join(', ')
}
