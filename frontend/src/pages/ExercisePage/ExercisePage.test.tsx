import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { AuthContext } from '../../auth/AuthContext'
import { joinPieces, personalize } from '../../hero/personalize'
import type { Series, SeriesExercise } from '../../types/Series'
import { BRIDGE } from '../../exercises/bridge'
import { ACADEMY } from '../../exercises/academy'
import { CAFE } from '../../exercises/cafe'
import { GAMES } from '../../exercises/games'
import { FIELD } from '../../exercises/field'
import { GAZETTE } from '../../exercises/gazette'
import { LIBRARY } from '../../exercises/library'
import { MARKET } from '../../exercises/market'
import { MILL } from '../../exercises/mill'
import { RADIO } from '../../exercises/radio'
import { STAGE } from '../../exercises/stage'
import type { ExerciseGame } from '../../exercises/ExerciseGame'
import ExercisePage from './ExercisePage'

const QUEST = {
  id: 1,
  title: 'Les connecteurs logiques',
  description: 'Complète 6 phrases.',
  skill: 'Connecteurs logiques',
  place: 'bridge',
  rewardCoins: 20,
  completed: false,
  paidSeriesLeft: 3,
}

const EXERCISE: SeriesExercise = {
  id: 10,
  theme: 'consequence',
  sentence: 'Il pleut, ___ je reste ici.',
  choices: ['car', 'donc', 'or', 'pourtant'],
  isNew: true,
  answer: null,
  correct: null,
  solution: null,
  explanation: null,
  source: null,
  place: 'bridge',
  document: null,
}

const ANSWERED: SeriesExercise = {
  ...EXERCISE,
  answer: 'car',
  correct: false,
  solution: 'donc',
  explanation: '« Donc » introduit la conséquence.',
  source: 'https://www.dictionnaire-academie.fr/article/A9D3028',
}

const STARTED: Series = { id: 5, finished: false, coinsEarned: null, exercises: [EXERCISE] }
const FINISHED: Series = { id: 5, finished: true, coinsEarned: 0, exercises: [ANSWERED] }

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

/** Sans HeroProvider, les habitants parlent au personnage par défaut. */
const sayToHero = (text: string) => joinPieces(personalize(text, { name: 'Camille', gender: 'woman' }))

function renderBridge(savedSeries: Series | null, updateCoins = vi.fn(), paidSeriesLeft = 3) {
  return renderExercises(BRIDGE, savedSeries, updateCoins, paidSeriesLeft)
}

function renderExercises(game: ExerciseGame, savedSeries: Series | null, updateCoins = vi.fn(), paidSeriesLeft = 3, finished = FINISHED) {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, options) => {
    if (String(url).endsWith('/quests')) return new Response(JSON.stringify([{ ...QUEST, place: game.placeId }]))
    if (String(url).endsWith('/answers')) return new Response(JSON.stringify({ series: finished, paidSeriesLeft, coins: 42 }))

    return new Response(JSON.stringify({
      series: options?.method === 'POST' ? STARTED : savedSeries,
      paidSeriesLeft,
    }))
  })

  renderPage(game, updateCoins)

  return fetchMock
}

function renderPage(game: ExerciseGame, updateCoins = vi.fn()) {
  render(
    <AuthContext value={{ user: null, loading: false, signIn: vi.fn(), signOut: vi.fn(), updateCoins, updateHero: vi.fn() }}>
      <MemoryRouter>
        <ExercisePage game={game} />
      </MemoryRouter>
    </AuthContext>,
  )
}

async function enter(button = 'Commencer') {
  fireEvent.click(await screen.findByRole('button', { name: button }))
}

/** Répond à la seule question, puis passe la correction. */
async function playToTheEnd(savedSeries: Series, finished: Series, paidSeriesLeft = 2) {
  const fetchMock = renderExercises(BRIDGE, savedSeries, vi.fn(), paidSeriesLeft, finished)
  await enter('Reprendre ma série')
  fireEvent.click(await screen.findByRole('button', { name: 'car' }))
  fireEvent.click(await screen.findByRole('button', { name: /Voir le résultat|Question suivante/ }))

  return fetchMock
}

it('commence une série quand la joueuse le demande', async () => {
  renderBridge(null)

  fireEvent.click(await screen.findByRole('button', { name: 'Commencer' }))

  expect(await screen.findByText('Question 1 sur 1')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'donc' })).toBeEnabled()
})

it('montre les règles avant de commencer, puis les range dans la bulle', async () => {
  renderBridge(null)

  expect(await screen.findByRole('heading', { name: 'Comment jouer' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Comment jouer' })).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Commencer' }))

  const bubble = await screen.findByRole('button', { name: 'Comment jouer' })
  const rules = document.getElementById(bubble.getAttribute('popovertarget')!)
  expect(rules).toHaveAttribute('popover', 'auto')
  expect(rules).toHaveTextContent('Choisis celui qui relie bien les deux idées')
})

it('corrige la réponse, puis montre le résultat', async () => {
  const updateCoins = vi.fn()
  renderBridge(STARTED, updateCoins)
  await enter('Reprendre ma série')

  fireEvent.click(await screen.findByRole('button', { name: 'car' }))

  expect(await screen.findByRole('heading', { name: 'C’était « donc »' })).toBeInTheDocument()
  expect(screen.getByText(ANSWERED.explanation!)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Académie française/ })).toHaveAttribute('href', ANSWERED.source)
  expect(screen.getByRole('button', { name: 'pourtant' })).toBeDisabled()
  expect(updateCoins).toHaveBeenCalledWith(42)

  fireEvent.click(screen.getByRole('button', { name: 'Voir le résultat' }))

  expect(screen.getByRole('heading', { name: '0 / 1' })).toBeInTheDocument()
})

it('ramène à l’accueil quand on revient après une série finie', async () => {
  renderBridge(FINISHED)

  expect(await screen.findByRole('button', { name: 'Commencer' })).toBeInTheDocument()
  expect(screen.getByText('Encore 3 séries payées aujourd’hui')).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: '0 / 1' })).not.toBeInTheDocument()
})

it('travaille de nuit, sans client, quand le lieu est fermé', async () => {
  renderExercises(MARKET, null, vi.fn(), 0)

  expect((await screen.findByRole('figure')).textContent).toContain(sayToHero(MARKET.night.story))
  expect(screen.getByText('Plus de série payée aujourd’hui')).toBeInTheDocument()

  await enter('Préparer l’étal de nuit')

  expect(await screen.findByText(/Question 1 sur 1/)).toBeInTheDocument()
  expect(document.querySelector('.room-layout-night')).toBeInTheDocument()
  expect(document.querySelector('.exercise-spoken')).not.toBeInTheDocument()
})

it('sert les clients au bon étal du marché', async () => {
  const served = { ...ANSWERED, id: 11, theme: 'everyday', correct: true }
  const { container } = render(
    <MARKET.Scene exercises={[{ ...EXERCISE, theme: 'work' }, served]} current={{ ...EXERCISE, theme: 'work' }} document={null} />,
  )

  expect(screen.getByRole('img', { name: 'Le marché : 1 sur 2 clients servis' })).toBeInTheDocument()
  expect(container.querySelectorAll('.client-at-blue')).toHaveLength(1)
  expect(container.querySelectorAll('.client-served .client-basket')).toHaveLength(1)
})

it.each(GAMES)('raconte l’histoire du lieu avant de commencer ($title)', async (game) => {
  const quest = { ...QUEST, place: game.placeId }
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) =>
    new Response(JSON.stringify(String(url).endsWith('/quests') ? [quest] : { series: null, paidSeriesLeft: 3 })),
  )
  render(
    <AuthContext value={{ user: null, loading: false, signIn: vi.fn(), signOut: vi.fn(), updateCoins: vi.fn(), updateHero: vi.fn() }}>
      <MemoryRouter>
        <ExercisePage game={game} />
      </MemoryRouter>
    </AuthContext>,
  )

  // Le prénom est dans sa propre balise : on compare le texte de toute la bulle.
  expect((await screen.findByRole('figure')).textContent).toContain(sayToHero(game.story))
  expect(screen.getByText(new RegExp(game.host.name))).toBeInTheDocument()
})

it('sert les habitués du café, et renverse la tasse en cas d’erreur', () => {
  const next = { ...EXERCISE, id: 12 }
  const { container } = render(
    <CAFE.Scene exercises={[{ ...ANSWERED, correct: true }, { ...ANSWERED, id: 11 }, next]} current={next} document={null} />,
  )

  expect(screen.getByRole('img', { name: 'Le café : 2 sur 3 habitués servis' })).toBeInTheDocument()
  expect(container.querySelectorAll('.cafe-cup')).toHaveLength(1)
  expect(container.querySelectorAll('.cafe-spill')).toHaveLength(1)
  expect(container.querySelector('.cafe-hero-1')).toBeInTheDocument()
})

it('garde le texte sous les yeux pendant les questions', async () => {
  const document = { title: 'Lire pour rien', genre: 'Essai', paragraphs: ['Je n’ai jamais ouvert un roman pour ma santé.'], recording: null }
  const question = { ...EXERCISE, sentence: 'Quel est le ton ?', choices: ['Ironique', 'Triste'], place: 'library' as const, document }
  renderExercises(LIBRARY, { ...STARTED, exercises: [question] })
  await enter('Reprendre ma série')

  expect(await screen.findByRole('article')).toHaveTextContent('Je n’ai jamais ouvert un roman')
  expect(screen.getByText('Quel est le ton ?')).toBeInTheDocument()
  expect(screen.queryByRole('img', { name: 'mot à trouver' })).not.toBeInTheDocument()
})

it('présente les articles du dossier un par un, et compose la une', () => {
  const document = { title: 'Bureau ou maison ?', genre: 'Dossier', paragraphs: ['Le calme\nTribune, par Lou\nJe dors mieux.', 'Le bruit\nEntretien\nOn apprend moins vite.'], recording: null }
  const { container } = render(
    <GAZETTE.Scene exercises={[{ ...ANSWERED, correct: true }, { ...ANSWERED, id: 11 }]} current={null} document={document} />,
  )

  expect(screen.getByRole('heading', { name: 'Le calme' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Document 2' }))
  expect(screen.getByRole('heading', { name: 'Le bruit' })).toBeInTheDocument()
  expect(screen.getByText('On apprend moins vite.')).toBeInTheDocument()
  expect(screen.queryByText('Je dors mieux.')).not.toBeInTheDocument()
  expect(screen.getByRole('img', { name: 'La une : 2 articles posés sur 2' })).toBeInTheDocument()
  expect(container.querySelectorAll('.gazette-blot')).toHaveLength(1)
})

it('fait tourner le moulin après une bonne réponse, et l’arrête après une erreur', () => {
  const right = { ...ANSWERED, correct: true }
  const wrong = { ...ANSWERED, id: 11 }
  const { container, rerender } = render(<MILL.Scene exercises={[right]} current={null} document={null} />)
  expect(container.querySelector('.mill-sails-turning')).toBeInTheDocument()

  rerender(<MILL.Scene exercises={[right, wrong]} current={null} document={null} />)

  expect(container.querySelector('.mill-sails-turning')).not.toBeInTheDocument()
  expect(container.querySelectorAll('.mill-torn')).toHaveLength(1)
})

it('fait applaudir le public pour une bonne réponse, et l’endort pour une erreur', () => {
  const right = { ...ANSWERED, correct: true }
  const { container } = render(<STAGE.Scene exercises={[right, ANSWERED, EXERCISE]} current={EXERCISE} document={null} />)

  expect(container.querySelectorAll('.spectator-clapping')).toHaveLength(1)
  expect(container.querySelectorAll('.spectator-asleep')).toHaveLength(1)
  expect(container.querySelectorAll('.spectator-waiting')).toHaveLength(4)
})

const SHOW = {
  title: 'La girafe du parking',
  genre: 'Émission',
  paragraphs: ['Sami\u00a0: Pardon\u00a0?', 'Léa\u00a0: La photo est vraie.'],
  recording: { file: 'girafe.mp3', video: null, author: 'La radio libre', license: 'CC BY-SA', source: 'https://radio.test/girafe' },
}

/** jsdom ne sait pas lire un son : ce faux lecteur prévient comme un vrai. */
class FakeAudio {
  static last: FakeAudio
  src: string
  playbackRate = 1
  currentTime = 0
  onplay?: () => void
  onpause?: (() => void) | null
  onerror?: (() => void) | null

  constructor(src: string) {
    this.src = src
    FakeAudio.last = this
  }

  async play() {
    this.onplay?.()
  }

  pause() {
    this.onpause?.()
  }
}

it('fait écouter une vraie voix sans montrer le texte, et cite sa source', () => {
  vi.stubGlobal('Audio', FakeAudio)
  render(<RADIO.Scene exercises={[EXERCISE]} current={EXERCISE} document={SHOW} />)

  expect(screen.queryByText('La photo est vraie.')).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'La radio libre' })).toHaveAttribute('href', 'https://radio.test/girafe')

  fireEvent.click(screen.getByRole('button', { name: 'Plus lentement' }))
  expect(FakeAudio.last).toMatchObject({ src: '/recordings/girafe.mp3', playbackRate: 0.8 })

  fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
  expect(screen.getByRole('button', { name: 'Écouter' })).toBeInTheDocument()
})

it('montre une vidéo sans la copier, et garde le texte pour la fin', () => {
  const document = { ...SHOW, recording: { ...SHOW.recording, file: null, video: 'abc123' } }
  render(<RADIO.Scene exercises={[EXERCISE]} current={EXERCISE} document={document} />)

  expect(screen.getByTitle(SHOW.title)).toHaveAttribute('src', expect.stringContaining('youtube-nocookie.com/embed/abc123'))
  expect(screen.queryByText('La photo est vraie.')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Écouter' })).not.toBeInTheDocument()
})

it('revient en arrière pour réentendre une phrase', () => {
  vi.stubGlobal('Audio', FakeAudio)
  render(<RADIO.Scene exercises={[EXERCISE]} current={EXERCISE} document={SHOW} />)

  fireEvent.change(screen.getByRole('slider', { name: 'Position dans l’émission' }), { target: { value: 1 } })
  fireEvent.click(screen.getByRole('button', { name: 'Reculer de 5 s' }))

  expect(FakeAudio.last.currentTime).toBe(0)
})

it('montre le texte de l’émission quand toutes les réponses sont données', () => {
  vi.stubGlobal('Audio', FakeAudio)
  render(<RADIO.Scene exercises={[ANSWERED]} current={null} document={SHOW} />)

  expect(screen.getByText('La photo est vraie.')).toBeInTheDocument()
})

it('donne le texte à lire si l’enregistrement ne se lance pas', () => {
  vi.stubGlobal('Audio', FakeAudio)
  render(<RADIO.Scene exercises={[EXERCISE]} current={EXERCISE} document={SHOW} />)

  act(() => FakeAudio.last.onerror?.())

  expect(screen.getByText('La photo est vraie.')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Écouter' })).not.toBeInTheDocument()
})

it('fait pousser une récolte par erreur corrigée, et montre le texte de la question', () => {
  const current = { ...EXERCISE, id: 13, place: 'library' as const }
  const document = { title: 'Lire pour rien', genre: 'Essai', paragraphs: ['Je lis.'], recording: null }
  const { container } = render(
    <FIELD.Scene exercises={[{ ...ANSWERED, correct: true }, ANSWERED, current]} current={current} document={document} />,
  )

  expect(container.querySelectorAll('.field-harvest')).toHaveLength(1)
  expect(container.querySelectorAll('.field-weed')).toHaveLength(1)
  expect(container.querySelectorAll('.field-sprout')).toHaveLength(1)
  expect(screen.getByRole('article')).toHaveTextContent('Lire pour rien')
})

it('dit d’où vient une erreur récoltée au champ', async () => {
  renderExercises(FIELD, STARTED)
  await enter('Reprendre ma série')

  expect(await screen.findByText(/Question 1 sur 1 · Pont des connecteurs/)).toBeInTheDocument()
})

it('félicite la joueuse quand il ne reste aucune erreur', async () => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, options) => {
    if (String(url).endsWith('/quests')) return new Response(JSON.stringify([{ ...QUEST, place: 'field' }]))
    if (options?.method === 'POST') return new Response('{}', { status: 404 })

    return new Response(JSON.stringify({ series: null, paidSeriesLeft: 3 }))
  })
  renderPage(FIELD)

  fireEvent.click(await screen.findByRole('button', { name: 'Commencer' }))

  expect(await screen.findByText(/Rien à désherber/)).toBeInTheDocument()
})

it('passe à la suite sans corriger pendant l’examen, puis donne les notes', async () => {
  const exercise = { ...EXERCISE, place: 'radio' as const }
  const fetchMock = renderExercises(ACADEMY, { ...STARTED, exercises: [exercise] })
  await enter('Reprendre ma série')

  fireEvent.click(await screen.findByRole('button', { name: 'car' }))

  expect(await screen.findByRole('heading', { name: '0 / 100' })).toBeInTheDocument()
  expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/answers'), expect.anything())
  expect(screen.queryByRole('heading', { name: 'C’était « donc »' })).not.toBeInTheDocument()
  expect(screen.getByText(/Diplôme non obtenu/)).toBeInTheDocument()
})

it('ne colore les vitraux qu’à la fin de l’examen', () => {
  const right = { ...ANSWERED, correct: true, place: 'radio' as const }
  const { container, rerender } = render(<ACADEMY.Scene exercises={[right, EXERCISE]} current={EXERCISE} document={null} />)
  expect(container.querySelectorAll('.academy-pane')).toHaveLength(1)
  expect(container.querySelector('.academy-right')).not.toBeInTheDocument()

  rerender(<ACADEMY.Scene exercises={[right]} current={null} document={null} />)

  expect(container.querySelectorAll('.academy-right')).toHaveLength(1)
})

it('demande le sens d’une expression au lieu d’un mot manquant', async () => {
  const idiom = { ...EXERCISE, sentence: 'Il *a ri jaune*.', choices: ['rire fort', 'rire gêné'] }
  renderBridge({ ...STARTED, exercises: [idiom] })
  await enter('Reprendre ma série')

  expect(await screen.findByText('a ri jaune')).toBeInTheDocument()
  expect(screen.getByText('Que veut dire l’expression soulignée ?')).toBeInTheDocument()
  expect(screen.queryByRole('img', { name: 'mot à trouver' })).not.toBeInTheDocument()
})

it('ne demande de nouveaux exercices que si la joueuse clique', async () => {
  const fetchMock = await playToTheEnd(STARTED, FINISHED)

  const button = await screen.findByRole('button', { name: 'Nouveaux exercices' })
  expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining('/quests/'), expect.objectContaining({ method: 'POST' }))

  fireEvent.click(button)

  expect(await screen.findByText('Question 1 sur 1')).toBeInTheDocument()
})

it('range chaque correction dans son cadre', async () => {
  const second = { ...ANSWERED, id: 11, answer: 'donc', correct: true, explanation: 'Bravo, c’est la suite logique.' }
  await playToTheEnd(STARTED, { ...FINISHED, exercises: [ANSWERED, second] })

  const cards = within(screen.getByRole('list', { name: 'Corrections' })).getAllByRole('listitem')
  expect(cards).toHaveLength(2)
  expect(cards[0]).toHaveTextContent(/Question 1.*Raté.*Ta réponsecar.*La bonne réponsedonc/)
  expect(cards[0]).toHaveTextContent(ANSWERED.explanation!)
  expect(cards[1]).toHaveTextContent(/Question 2.*Juste.*Ta réponsedonc/)
  expect(cards[1]).not.toHaveTextContent('La bonne réponse')
})

it('ferme le lieu après la dernière série payée', async () => {
  await playToTheEnd(STARTED, FINISHED, 0)

  expect(screen.getByText(/Le lieu ferme jusqu’à demain/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Clouer à la lanterne' })).toBeInTheDocument()
})

it('affiche un message si l’API ne répond pas', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'))
  render(
    <MemoryRouter>
      <ExercisePage game={BRIDGE} />
    </MemoryRouter>,
    {
      wrapper: ({ children }) => (
        <AuthContext value={{ user: null, loading: false, signIn: vi.fn(), signOut: vi.fn(), updateCoins: vi.fn(), updateHero: vi.fn() }}>
          {children}
        </AuthContext>
      ),
    },
  )

  expect(await screen.findByRole('alert')).toHaveTextContent('Impossible de charger les exercices')
})
