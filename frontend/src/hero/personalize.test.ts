import { expect, it } from 'vitest'
import { GAMES } from '../exercises/games'
import { personalize } from './personalize'

it('glisse le prénom et accorde le texte', () => {
  const text = 'Te voilà {installée|installé}, {name} ! {Prête|Prêt} ?'

  expect(personalize(text, { name: 'Lou', gender: 'woman' })).toBe('Te voilà installée, Lou ! Prête ?')
  expect(personalize(text, { name: 'Sam', gender: 'man' })).toBe('Te voilà installé, Sam ! Prêt ?')
})

// Une accolade oubliée s'afficherait telle quelle à l'écran.
it.each(GAMES)('appelle par son prénom à l’accueil ($title)', ({ story, night, comments, nothingToDo = '' }) => {
  expect(story).toContain('{name}')

  for (const text of [story, night.closed, night.story, ...Object.values(comments), nothingToDo]) {
    expect(personalize(text, { name: 'Lou', gender: 'man' })).not.toMatch(/[{}|]/)
  }
})
