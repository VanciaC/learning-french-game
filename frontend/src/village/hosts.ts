import portrait from '../assets/village/portrait.png'
import type { Host } from '../exercises/ExerciseGame'
import { GAMES } from '../exercises/games'
import { GUIDE } from '../tutorial/guide'
import type { PlaceId } from './places'

const HEROINE: Host = { name: 'Toi', job: '', portrait }

/** Qui parle quand on s'approche d'un lieu. Chez soi, on se parle à soi-même. */
export function getHost(id: PlaceId): Host {
  if (id === 'shop') return GUIDE

  return GAMES.find(({ placeId }) => placeId === id)?.host ?? HEROINE
}
