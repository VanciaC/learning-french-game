import armchair from '../assets/workshop/armchair.png'
import cat from '../assets/workshop/cat.png'
import curtains from '../assets/workshop/curtains.png'
import garland from '../assets/workshop/garland.png'
import plant from '../assets/workshop/plant.png'
import rug from '../assets/workshop/rug.png'
import { GOODS, type ItemCode } from '../shop/goods'

export type DecorCode = 'plant' | 'garland' | 'curtains' | 'rug' | 'armchair' | 'cat'
export type FurnitureCode = ItemCode | DecorCode

type Furniture = {
  code: FurnitureCode
  image: string
  left: string
  top: string
  width: string
}

/** Du fond de la pièce vers l'avant : chaque meuble se dessine par-dessus les précédents. */
export const FURNITURE: Furniture[] = [
  { code: 'garland', image: garland, left: '0%', top: '2.593%', width: '100%' },
  { code: 'curtains', image: curtains, left: '32.812%', top: '4.444%', width: '34.688%' },
  { code: 'shelf', image: GOODS.shelf.image, left: '3.125%', top: '7.407%', width: '31.562%' },
  { code: 'plant', image: plant, left: '29.375%', top: '28.519%', width: '15.625%' },
  { code: 'scissors', image: GOODS.scissors.image, left: '67.812%', top: '12.222%', width: '6.562%' },
  { code: 'hoop', image: GOODS.hoop.image, left: '75.938%', top: '12.222%', width: '8.438%' },
  { code: 'gauge', image: GOODS.gauge.image, left: '86.562%', top: '12.593%', width: '3.438%' },
  { code: 'iron', image: GOODS.iron.image, left: '63.438%', top: '34.074%', width: '9.375%' },
  { code: 'machine', image: GOODS.machine.image, left: '70.625%', top: '29.259%', width: '20.312%' },
  { code: 'basket', image: GOODS.basket.image, left: '73.75%', top: '48.148%', width: '14.375%' },
  { code: 'rug', image: rug, left: '25.625%', top: '67.037%', width: '47.812%' },
  { code: 'loom', image: GOODS.loom.image, left: '40%', top: '42.963%', width: '14.062%' },
  { code: 'mannequin', image: GOODS.mannequin.image, left: '51.875%', top: '33.333%', width: '10.938%' },
  { code: 'armchair', image: armchair, left: '5%', top: '52.963%', width: '22.812%' },
  { code: 'cat', image: cat, left: '55%', top: '72.963%', width: '14.062%' },
  { code: 'needles', image: GOODS.needles.image, left: '10%', top: '74.444%', width: '19.062%' },
  { code: 'wheel', image: GOODS.wheel.image, left: '70%', top: '65.185%', width: '24.062%' },
]

export function getFurnitureImage(code: FurnitureCode): string {
  return FURNITURE.find((furniture) => furniture.code === code)!.image
}