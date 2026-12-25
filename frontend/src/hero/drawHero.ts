import type { Look } from '../types/Hero'
import layers from './layers.json'
import { findOption, HAIR_COLORS, HAIRCUTS, OUTFITS, SCARVES, SKINS } from './looks'

const PORTRAIT_SIZE = 64
const SPRITE = { width: 16, height: 22 }

/**
 * Dans les calques, une lettre dit « cheveux » ou « écharpe », pas « marron » ou « jaune ».
 * La vraie couleur n'arrive qu'ici : un seul dessin suffit pour toutes les combinaisons.
 */
function getPalette({ hairColor, skin, outfit, scarf }: Look): Record<string, string> {
  const hair = findOption(HAIR_COLORS, hairColor)
  const face = findOption(SKINS, skin)
  const cloth = findOption(OUTFITS, outfit)
  const wool = findOption(SCARVES, scarf ?? 'mustard')

  return {
    o: '#3a2a2e', w: '#fffaf0', e: '#6b4634', m: '#a2452f', p: '#7a4a35',
    // Un verre laisse voir la peau : sur un si petit visage, une monture pleine cacherait tout.
    l: 'rgb(255 255 255 / 50%)',
    h: hair.base, H: hair.light, j: hair.dark,
    s: face.base, S: face.dark, b: face.blush,
    c: cloth.base, C: cloth.dark,
    f: wool.base, F: wool.dark, G: wool.light,
  }
}

/** Peint un calque : « h12.3 » veut dire douze pixels de cheveux, puis trois pixels vides. */
function paint(pen: CanvasRenderingContext2D, layer: string, palette: Record<string, string>, left: number, width: number) {
  let index = 0

  for (const [, letter, count] of layer.matchAll(/([.a-zA-Z])(\d*)/g)) {
    const end = index + Number(count || 1)

    for (; index < end; index++) {
      if (letter === '.') continue

      pen.fillStyle = palette[letter]
      pen.fillRect(left + (index % width), Math.floor(index / width), 1, 1)
    }
  }
}

/** Dessine dans une image cachée, et rend son adresse : elle s'utilise ensuite comme n'importe quel fichier. */
function createImage(width: number, height: number, draw: (pen: CanvasRenderingContext2D) => void): string {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const pen = canvas.getContext('2d')
  if (pen) draw(pen)

  return canvas.toDataURL()
}

/** Le visage, pour les dialogues : on empile les calques, du dos jusqu'aux cheveux de devant. */
export function drawPortrait(look: Look): string {
  const { haircut, scarf, glasses } = look
  const { gender } = findOption(HAIRCUTS, haircut)
  const { portrait } = layers
  const stack = [
    portrait[`back-${haircut}`],
    portrait[`body-${gender}`],
    ...(scarf ? [portrait.scarf] : []),
    portrait[`face-${gender}`],
    // Les lunettes passent sous les cheveux : une mèche peut les couvrir.
    ...(glasses ? [layers.glasses.portrait] : []),
    portrait[`hair-${haircut}`],
  ]

  return createImage(PORTRAIT_SIZE, PORTRAIT_SIZE, (pen) => {
    const palette = getPalette(look)
    stack.forEach((layer) => paint(pen, layer, palette, 0, PORTRAIT_SIZE))
  })
}

/** Le petit personnage de la carte : trois poses côte à côte, de face puis en marche. */
export function drawSprite(look: Look): string {
  const poses = layers.walk[look.haircut][look.scarf ? 'scarf' : 'plain']

  return createImage(SPRITE.width * poses.length, SPRITE.height, (pen) => {
    const palette = getPalette(look)
    poses.forEach((pose, index) => {
      const stack = look.glasses ? [pose, layers.glasses.walk[index]] : [pose]
      stack.forEach((layer) => paint(pen, layer, palette, index * SPRITE.width, SPRITE.width))
    })
  })
}
