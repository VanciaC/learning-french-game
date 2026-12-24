import type { Point } from '../MiniGame'

const CIRCLE: [number, number][] = Array.from({ length: 41 }, (_, index) => {
  const angle = (index / 40) * 2 * Math.PI

  return [160 + 58 * Math.sin(angle), 100 - 58 * Math.cos(angle)]
})

/** Les coins de chaque patron, dans l'ordre de la coupe, sur une toile de 320 x 200. */
const CORNERS: Record<string, [number, number][]> = {
  scrunchie: [[50, 80], [270, 80], [276, 100], [270, 122], [50, 122], [44, 100], [50, 80]],
  beanie: CIRCLE,
  collar: [[60, 70], [100, 52], [160, 78], [220, 52], [260, 70], [268, 110], [236, 146], [196, 138], [160, 106], [124, 138], [84, 146], [52, 110], [60, 70]],
  tote: [[100, 40], [220, 40], [214, 162], [106, 162], [100, 40]],
  skirt: [[132, 38], [188, 38], [238, 146], [200, 160], [160, 164], [120, 160], [82, 146], [132, 38]],
  shirt: [[126, 38], [146, 50], [174, 50], [194, 38], [222, 54], [208, 84], [204, 162], [116, 162], [112, 84], [98, 54], [126, 38]],
  dress: [[128, 34], [140, 56], [180, 56], [192, 34], [206, 56], [184, 92], [234, 160], [160, 168], [86, 160], [136, 92], [114, 56], [128, 34]],
  coat: [[130, 32], [160, 52], [190, 32], [226, 52], [238, 118], [214, 120], [206, 84], [214, 168], [106, 168], [114, 84], [106, 120], [82, 118], [94, 52], [130, 32]],
}

/** L'écart entre deux points du contour, en pixels. */
export const POINT_GAP = 2

/** Le contour d'un vêtement, découpé en points espacés de deux pixels. */
export function getOutline(pattern: string): Point[] {
  const corners = CORNERS[pattern] ?? CORNERS.scrunchie
  const points: Point[] = []

  for (let index = 0; index < corners.length - 1; index++) {
    const [startX, startY] = corners[index]
    const [endX, endY] = corners[index + 1]
    const count = Math.max(1, Math.round(Math.hypot(endX - startX, endY - startY) / POINT_GAP))

    for (let step = 0; step < count; step++) {
      points.push({
        x: startX + ((endX - startX) * step) / count,
        y: startY + ((endY - startY) * step) / count,
      })
    }
  }

  const [lastX, lastY] = corners[corners.length - 1]
  points.push({ x: lastX, y: lastY })

  return points
}
