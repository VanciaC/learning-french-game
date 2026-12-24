import gauge from '../assets/shop/gauge.png'
import hoop from '../assets/shop/hoop.png'
import iron from '../assets/shop/iron.png'
import jar from '../assets/shop/jar.png'
import loom from '../assets/shop/loom.png'
import machine from '../assets/shop/machine.png'
import mannequin from '../assets/shop/mannequin.png'
import needles from '../assets/shop/needles.png'
import scissors from '../assets/shop/scissors.png'
import shelf from '../assets/shop/shelf.png'
import wheel from '../assets/shop/wheel.png'
import basket from '../assets/shop/basket.png'

export type ItemCode =
  | 'basket' | 'jar'
  | 'gauge' | 'needles' | 'hoop' | 'scissors' | 'shelf'
  | 'iron' | 'mannequin' | 'wheel' | 'loom' | 'machine'

type Good = {
  image: string
  left: string
  top: string
  width: string
}

export const GOODS: Record<ItemCode, Good> = {
  gauge: { image: gauge, left: '61.25%', top: '7.407%', width: '3.438%' },
  needles: { image: needles, left: '4.375%', top: '77.037%', width: '19.062%' },
  hoop: { image: hoop, left: '49.375%', top: '9.63%', width: '8.438%' },
  scissors: { image: scissors, left: '40%', top: '7.037%', width: '6.562%' },
  shelf: { image: shelf, left: '2.5%', top: '5.185%', width: '31.562%' },
  iron: { image: iron, left: '38.75%', top: '30.741%', width: '9.375%' },
  mannequin: { image: mannequin, left: '18.75%', top: '43.704%', width: '10.938%' },
  wheel: { image: wheel, left: '75%', top: '49.259%', width: '24.062%' },
  loom: { image: loom, left: '4.375%', top: '49.63%', width: '14.062%' },
  machine: { image: machine, left: '64.062%', top: '23.704%', width: '20.312%' },
  basket: { image: basket, left: '76.875%', top: '81.481%', width: '14.375%' },
  jar: { image: jar, left: '53.125%', top: '30.741%', width: '5.625%' },
}
