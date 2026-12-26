import { afterEach, expect, it } from 'vitest'
import { findSentence, readSelection } from './selection'

afterEach(() => {
  document.body.innerHTML = ''
})

function select(html: string, text: string) {
  document.body.innerHTML = html
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    const start = node.data.indexOf(text)
    if (start === -1) continue
    const range = document.createRange()
    range.setStart(node, start)
    range.setEnd(node, start + text.length)
    const selection = getSelection()!
    selection.removeAllRanges()
    selection.addRange(range)

    return readSelection(selection)
  }
}

it('garde le mot avec sa phrase, sans la ponctuation', () => {
  expect(select('<p>Il pleut. L’enjeu, ici, est <b>grand</b> ! On y va.</p>', 'enjeu, ')).toEqual({
    text: 'enjeu',
    sentence: 'L’enjeu, ici, est grand !',
    isSecret: false,
  })
})

it('sait que la question attend encore sa réponse', () => {
  expect(select('<section data-unanswered="true"><p>Il broie du noir.</p></section>', 'noir')?.isSecret).toBe(true)
})

it('ignore les boîtes de dialogue, les nombres et les paragraphes entiers', () => {
  expect(select('<dialog open><p>Un mot</p></dialog>', 'mot')).toBeNull()
  expect(select('<p>En 2027</p>', '2027')).toBeNull()
  const long = 'un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze'
  expect(select(`<p>${long}</p>`, long)).toBeNull()
})

it('rend le mot seul quand la phrase est introuvable', () => {
  expect(findSentence('enjeu', 'Rien ici.')).toBe('enjeu')
})
