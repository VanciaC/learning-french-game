import type { Host } from '../exercises/ExerciseGame'
import { GAMES } from '../exercises/games'
import { GUIDE } from '../tutorial/guide'
import type { PlaceId } from './places'

/** Qui parle quand on s'approche d'un lieu. Personne chez soi : on se parle à soi-même. */
export function getHost(id: PlaceId): Host | undefined {
  if (id === 'shop') return GUIDE

  return GAMES.find(({ placeId }) => placeId === id)?.host
}
