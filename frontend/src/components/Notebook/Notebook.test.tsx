import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { AuthContext } from '../../auth/AuthContext'
import { useNotebook, type PickedText } from '../../notebook/NotebookContext'
import { NotebookProvider } from '../../notebook/NotebookProvider'
import type { SavedWord } from '../../types/SavedWord'
import NotebookLayer from './NotebookLayer'

const THEMES = [
  { place: 'bridge', theme: 'cause', state: 'known', rate: 90, answersLeft: 0 },
  { place: 'bridge', theme: 'concession', state: 'weak', rate: 45, answersLeft: 0 },
  { place: 'mill', theme: 'flaw', state: 'new', rate: 0, answersLeft: 3 },
]

const DICTIONARY = {
  entries: { enjeu: [['nom masculin', ['Somme misée.', 'Ce que l’on risque.']]] },
  forms: {},
  expressions: {},
}

const STAKE: SavedWord = {
  id: 1, text: 'enjeu', definition: 'Ce que l’on risque.', nature: 'nom masculin', context: 'L’enjeu est grand.',
  place: 'library', known: false, savedAt: '2026-12-26T10:00:00+00:00',
}
const YET: SavedWord = { ...STAKE, id: 2, text: 'néanmoins', definition: 'Malgré cela.', context: null, place: null }

let words: SavedWord[]

beforeEach(() => {
  words = [STAKE, YET]
  Element.prototype.scrollIntoView = vi.fn()
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, options) => {
    const path = String(url)
    const body = options?.body ? JSON.parse(String(options.body)) : null
    if (path.startsWith('/dictionary/')) return new Response(JSON.stringify(DICTIONARY))
    if (path.endsWith('/progress')) return new Response(JSON.stringify(THEMES))
    if (path === '/api/me/words' && options?.method === 'POST') return new Response(JSON.stringify({ ...STAKE, ...body, id: 9 }), { status: 201 })
    if (path === '/api/me/words') return new Response(JSON.stringify(words))
    if (options?.method === 'DELETE') return new Response(null, { status: 204 })
    if (options?.method === 'PATCH') return new Response(JSON.stringify({ ...words.find(({ id }) => path.endsWith(`/${id}`)), ...body }))
    return new Response('{}')
  })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function Page({ picked }: { picked: PickedText }) {
  const { open, pick } = useNotebook()

  return (
    <>
      <button type="button" onClick={open}>Ouvrir</button>
      <button type="button" onClick={() => pick(picked)}>Choisir</button>
    </>
  )
}

function renderGame(picked: PickedText = { text: 'enjeu', sentence: 'Quel est l’enjeu ?', isSecret: false }) {
  const user = { id: 1, email: 'joueuse@example.com', coins: 0, hero: null }
  render(
    <AuthContext value={{ user, loading: false, signIn: vi.fn(), signOut: vi.fn(), updateCoins: vi.fn(), updateHero: vi.fn() }}>
      <MemoryRouter initialEntries={['/bibliotheque']}>
        <NotebookProvider>
          <Page picked={picked} />
          <NotebookLayer />
        </NotebookProvider>
      </MemoryRouter>
    </AuthContext>,
  )
}

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))

function getSentBody() {
  const call = vi.mocked(fetch).mock.calls.find(([, options]) => options?.method === 'POST')

  return JSON.parse(String(call?.[1]?.body))
}

it('cache la définition, puis passe au mot suivant', async () => {
  renderGame()
  click('Ouvrir')

  expect(await screen.findByRole('heading', { name: 'enjeu' })).toBeInTheDocument()
  expect(screen.getByText(/La bibliothèque, le 26 décembre/)).toBeInTheDocument()
  expect(screen.queryByText('Ce que l’on risque.')).not.toBeInTheDocument()

  click(/Tu t’en souviens/)
  expect(screen.getByText('Ce que l’on risque.')).toBeInTheDocument()

  click('À revoir')
  expect(await screen.findByRole('heading', { name: 'néanmoins' })).toBeInTheDocument()
  expect(screen.queryByText('Malgré cela.')).not.toBeInTheDocument()
})

it('range un mot su, et laisse la place au suivant', async () => {
  renderGame()
  click('Ouvrir')
  fireEvent.click(await screen.findByRole('button', { name: 'À revoir 2' }))
  click(/Tu t’en souviens/)
  click('Je le sais')

  expect(await screen.findByRole('button', { name: 'Sus 1' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'néanmoins' })).toBeInTheDocument()
})

it('croise les filtres, et les efface', async () => {
  words = [STAKE, { ...YET, text: 'broyer du noir', nature: 'expression', known: true }]
  renderGame()
  click('Ouvrir')
  fireEvent.click(await screen.findByRole('button', { name: 'Expressions 1' }))

  expect(screen.getByRole('heading', { name: 'broyer du noir' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'À revoir 0' })).toBeInTheDocument()

  fireEvent.change(screen.getByRole('combobox', { name: 'Rencontrés' }), { target: { value: 'library' } })
  expect(screen.getByText('Page blanche')).toBeInTheDocument()

  click('Effacer les filtres')
  expect(screen.getByRole('heading', { name: 'enjeu' })).toBeInTheDocument()
})

it('demande avant de retirer un mot', async () => {
  renderGame()
  click('Ouvrir')
  await screen.findByRole('heading', { name: 'enjeu' })
  click(/Tu t’en souviens/)
  click('Retirer')
  expect(screen.getByRole('button', { name: 'Tous 2' })).toBeInTheDocument()

  click('Retirer ce mot')
  expect(await screen.findByRole('button', { name: 'Tous 1' })).toBeInTheDocument()
})

it('explique comment remplir un carnet vide', async () => {
  words = []
  renderGame()
  click('Ouvrir')

  expect(await screen.findByText('Ton carnet t’attend')).toBeInTheDocument()
})

it('montre les progrès dans le deuxième onglet', async () => {
  renderGame()
  click('Ouvrir')
  click('Mes progrès')

  expect(await screen.findByText('1 thème sur 3')).toBeInTheDocument()
  expect(screen.getByText('À reprendre, 45 %')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'S’entraîner au pont' })).toHaveAttribute('href', '/pont')

  click(/^Essai/)
  expect(screen.getByText('Pas encore vu')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'S’entraîner au moulin' })).toHaveAttribute('href', '/moulin')

  fireEvent.click(screen.getByRole('link', { name: 'S’entraîner au moulin' }))
  await waitFor(() => expect(screen.queryByText('Pas encore vu')).not.toBeInTheDocument())
})

it('garde le sens choisi, avec la phrase et le lieu', async () => {
  words = []
  renderGame()
  click('Choisir')
  fireEvent.click(await screen.findByRole('radio', { name: 'Ce que l’on risque.' }))
  click('Garder dans mon carnet')

  expect(await screen.findByText('C’est noté !')).toBeInTheDocument()
  expect(getSentBody()).toEqual({
    text: 'enjeu', definition: 'Ce que l’on risque.', nature: 'nom masculin', context: 'Quel est l’enjeu ?', place: 'library',
  })
})

it('ne donne pas la réponse d’une question en cours', async () => {
  words = []
  renderGame({ text: 'enjeu', sentence: 'Quel est l’enjeu ?', isSecret: true })
  click('Choisir')
  expect(await screen.findByText(/Réponds d’abord à la question/)).toBeInTheDocument()
  expect(screen.queryByText('Ce que l’on risque.')).not.toBeInTheDocument()

  click('Garder dans mon carnet')
  await screen.findByText('C’est noté !')
  expect(getSentBody().definition).toBe('Somme misée. / Ce que l’on risque.')
})

it('propose d’abord l’explication de l’exercice', async () => {
  words = []
  renderGame({ text: 'enjeu', sentence: 'Quel est l’enjeu ?', isSecret: false, lesson: 'ce qu’on peut perdre' })
  click('Choisir')

  expect(await screen.findByRole('radio', { name: 'Ce qu’on peut perdre' })).toBeChecked()
})

it('laisse écrire sa définition, et reconnaît un mot déjà gardé', async () => {
  renderGame({ text: 'zblorg', sentence: 'zblorg', isSecret: false })
  click('Choisir')
  const card = await screen.findByRole('dialog', { name: 'Garder « zblorg »' })
  fireEvent.change(await within(card).findByRole('textbox', { name: 'Ma définition' }), { target: { value: 'Un mot inventé' } })
  click('Garder dans mon carnet')
  await screen.findByText('C’est noté !')
  expect(getSentBody()).toMatchObject({ definition: 'Un mot inventé', nature: null, context: null, place: null })
  cleanup()

  renderGame()
  click('Choisir')
  expect(await screen.findByRole('button', { name: 'Déjà dans ton carnet' })).toBeDisabled()
})
