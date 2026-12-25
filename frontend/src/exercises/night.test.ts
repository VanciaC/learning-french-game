import { expect, it } from 'vitest'
import { GUIDE } from '../tutorial/guide'
import { getPortrait } from './ExerciseGame'
import { GAMES } from './games'

it('donne à chaque habitant un portrait de nuit à lui', () => {
  const hosts = [GUIDE, ...GAMES.map(({ host }) => host)]
  const portraits = hosts.flatMap((host) => [getPortrait(host, false), getPortrait(host, true)])

  expect(new Set(portraits).size).toBe(hosts.length * 2)
})
