export const COLORS = [
  { code: 'white', name: 'Blanc', hex: '#f3f1ee' },
  { code: 'cream', name: 'Crème', hex: '#e3d3ae' },
  { code: 'mustard', name: 'Moutarde', hex: '#d0963c' },
  { code: 'coral', name: 'Corail', hex: '#dd7a55' },
  { code: 'cherry', name: 'Cerise', hex: '#b8383f' },
  { code: 'pink', name: 'Rose', hex: '#dd8fa0' },
  { code: 'raspberry', name: 'Framboise', hex: '#b13a62' },
  { code: 'plum', name: 'Prune', hex: '#6f4a7d' },
  { code: 'lavender', name: 'Lavande', hex: '#a08fc6' },
  { code: 'sky-blue', name: 'Bleu ciel', hex: '#7fb0cc' },
  { code: 'night-blue', name: 'Bleu nuit', hex: '#3d5580' },
  { code: 'sage', name: 'Vert sauge', hex: '#93aa7c' },
  { code: 'fir', name: 'Vert sapin', hex: '#3f6f50' },
  { code: 'black', name: 'Noir', hex: '#4a4652' },
] as const

export type Color = (typeof COLORS)[number]
export type ColorCode = Color['code']

export function getColor(code: ColorCode): Color {
  return COLORS.find((color) => color.code === code)!
}
