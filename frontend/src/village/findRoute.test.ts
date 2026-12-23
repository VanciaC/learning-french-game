import { expect, it } from 'vitest'
import { findRoute } from './findRoute'
import { getPlace } from './places'

it('va tout droit dans la même rue', () => {
  const mill = getPlace('mill').door

  expect(findRoute(getPlace('bridge').door, mill)).toEqual([mill])
})

it('descend par l’allée pour rejoindre la rue du bas', () => {
  const gazette = getPlace('gazette').door

  expect(findRoute(getPlace('bridge').door, gazette)).toEqual([
    { x: 399, y: 178 },
    { x: 399, y: 292 },
    gazette,
  ])
})

it('repasse par le pont pour changer de rive', () => {
  const stage = getPlace('stage').door

  expect(findRoute(getPlace('market').door, stage)).toEqual([
    { x: 124, y: 292 },
    { x: 124, y: 178 },
    { x: 399, y: 178 },
    { x: 399, y: 292 },
    stage,
  ])
})

it('ne bouge pas si l’héroïne est déjà arrivée', () => {
  const bridge = getPlace('bridge').door

  expect(findRoute(bridge, bridge)).toEqual([])
})
