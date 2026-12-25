import { expect, it } from 'vitest'
import { GAMES } from '../exercises/games'
import { joinPieces, personalize, slicePieces, type Listener } from './personalize'

const say = (text: string, listener: Listener) => joinPieces(personalize(text, listener))

it('glisse le prénom et accorde le texte', () => {
  const text = 'Te voilà {installée|installé}, {name} ! {Prête|Prêt} ?'

  expect(say(text, { name: 'Lou', gender: 'woman' })).toBe('Te voilà installée, Lou\u00a0! Prête\u00a0?')
  expect(say(text, { name: 'Sam', gender: 'man' })).toBe('Te voilà installé, Sam\u00a0! Prêt\u00a0?')
})

it('ne met en valeur que le prénom, même s’il ressemble à un autre mot', () => {
  const pieces = personalize('Le pont, {name}, le pont !', { name: 'pont', gender: 'man' })

  expect(pieces.filter(({ isName }) => isName)).toHaveLength(1)
})

it('coupe la phrase au milieu du prénom sans le perdre', () => {
  const pieces = personalize('Hé, {name} !', { name: 'Camille', gender: 'woman' })

  expect(slicePieces(pieces, 0, 7)).toEqual([{ text: 'Hé, ', isName: false }, { text: 'Cam', isName: true }])
  expect(slicePieces(pieces, 7, 99)).toEqual([{ text: 'ille', isName: true }, { text: '\u00a0!', isName: false }])
})

// Une accolade oubliée s'afficherait telle quelle à l'écran.
it.each(GAMES)('appelle par son prénom à l’accueil ($title)', ({ story, night, comments, nothingToDo = '' }) => {
  expect(story).toContain('{name}')

  for (const text of [story, night.closed, night.story, ...Object.values(comments), nothingToDo]) {
    expect(say(text, { name: 'Lou', gender: 'man' })).not.toMatch(/[{}|]/)
  }
})
