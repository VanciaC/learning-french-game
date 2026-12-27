import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router'
import { SILENCE, SoundContext } from '../../sound/SoundContext'
import { SoundProvider } from '../../sound/SoundProvider'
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
import { formatTime } from '../../exercises/time'
import type { ExerciseGame } from '../../exercises/ExerciseGame'
import type { Day } from '../../types/Day'
import ExercisePage from './ExercisePage'

const QUEST = {
  id: 1,
  title: 'Les connecteurs logiques',
  description: 'Complète 6 phrases.',
  skill: 'Connecteurs logiques',
  place: 'bridge',
  rewardCoins: 20,
  nextRewardCoins: 20,
  completed: false,
  paidSeriesLeft: 3,
  paidSeriesPerDay: 3,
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
  ideasNeeded: null,
  minWords: null,
  ideas: null,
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
  sessionStorage.clear()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  localStorage.clear()
})

/** Sans HeroProvider, les habitants parlent au personnage par défaut. */
const sayToHero = (text: string) => joinPieces(personalize(text, { name: 'Camille', gender: 'woman' }))

function renderBridge(savedSeries: Series | null, updateCoins = vi.fn(), paidSeriesLeft = 3) {
  return renderExercises(BRIDGE, savedSeries, updateCoins, paidSeriesLeft)
}

const DAY: Day = { isNight: false, placesLeft: ['market'] }
const NIGHT: Day = { isNight: true, placesLeft: [] }

function renderExercises(
  game: ExerciseGame, savedSeries: Series | null, updateCoins = vi.fn(), paidSeriesLeft = 3, finished = FINISHED, day = DAY,
) {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, options) => {
    if (String(url).endsWith('/quests')) return new Response(JSON.stringify([{ ...QUEST, place: game.placeId, paidSeriesPerDay: game.isExam ? 1 : 3 }]))
    if (String(url).endsWith('/day')) return new Response(JSON.stringify(day))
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
  // Du texte, et plus un bouton : on peut en sélectionner un mot.
  expect(screen.getByText('pourtant', { selector: '.choice' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Garder « donc » dans mon carnet' })).toBeInTheDocument()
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
  renderExercises(MARKET, null, vi.fn(), 0, FINISHED, NIGHT)

  expect((await screen.findByRole('figure')).textContent).toContain(sayToHero(MARKET.night.story))
  expect(screen.queryByText(/série payée/)).not.toBeInTheDocument()

  await enter('Préparer l’étal de nuit')

  expect(await screen.findByText(/Question 1 sur 1/)).toBeInTheDocument()
  expect(document.querySelector('.room-layout-night')).toBeInTheDocument()
  expect(document.querySelector('.exercise-spoken')).not.toBeInTheDocument()
})

it('ferme le lieu sans série payée, et montre ce qu’il reste avant la nuit', async () => {
  renderExercises(MARKET, null, vi.fn(), 0)

  expect((await screen.findByRole('figure')).textContent).toContain(sayToHero(MARKET.night.closed))
  expect(screen.getByText('Plus de série payée aujourd’hui')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Marché aux mots' })).toHaveAttribute('href', '/marche')
  expect(screen.queryByRole('button', { name: 'Préparer l’étal de nuit' })).not.toBeInTheDocument()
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
  const document = { title: 'Lire pour rien', genre: 'Essai', paragraphs: ['Je n’ai jamais ouvert un roman pour ma santé.'], publication: null, introduction: null }
  const question = { ...EXERCISE, sentence: 'Quel est le ton ?', choices: ['Ironique', 'Triste'], place: 'library' as const, document }
  renderExercises(LIBRARY, { ...STARTED, exercises: [question] })
  await enter('Reprendre ma série')

  expect(await screen.findByRole('article')).toHaveTextContent('Je n’ai jamais ouvert un roman')
  expect(screen.getByText('Quel est le ton ?')).toBeInTheDocument()
  expect(screen.queryByRole('img', { name: 'mot à trouver' })).not.toBeInTheDocument()
})

it('présente les articles du dossier un par un, et compose la une', () => {
  const document = { title: 'Bureau ou maison ?', genre: 'Dossier', paragraphs: ['Le calme\nTribune, par Lou\nJe dors mieux.', 'Le bruit\nEntretien\nOn apprend moins vite.'], publication: null, introduction: null }
  const { container } = render(
    <GAZETTE.Scene exercises={[{ ...ANSWERED, correct: true }, { ...ANSWERED, id: 11 }]} current={null} document={document} />,
  )

  expect(screen.getByRole('heading', { name: 'Le calme' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Document 2' }))
  expect(screen.getByRole('heading', { name: 'Le bruit' })).toBeInTheDocument()
  expect(screen.getByText('On apprend moins vite.')).toBeInTheDocument()
  expect(screen.getByText('Je dors mieux.')).not.toBeVisible()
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
  publication: { file: 'girafe.mp3', video: null, counter: null, author: 'La radio libre', license: 'CC BY-SA', source: 'https://radio.test/girafe' },
  introduction: 'Une photo intrigue tout le quartier. Sami interroge Léa.',
}

/** jsdom ne sait pas lire un son : ce faux lecteur prévient comme un vrai. */
class FakeAudio {
  static last: FakeAudio
  src: string
  playbackRate = 1
  volume = 1
  currentTime = 0
  duration = 60
  onloadedmetadata?: () => void
  onplay?: () => void
  onpause?: (() => void) | null
  onended?: () => void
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

  fireEvent.click(screen.getByRole('button', { name: 'Écouter à mon rythme, sans chrono' }))
  fireEvent.click(screen.getByRole('button', { name: 'Plus lentement' }))
  expect(FakeAudio.last).toMatchObject({ src: '/recordings/girafe.mp3', playbackRate: 0.8 })

  fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
  expect(screen.getByRole('button', { name: 'Écouter' })).toBeInTheDocument()
})

it('cite les auteurs d’un article et garde ses intertitres', () => {
  const article = {
    title: 'Où sont les lecteurs ?',
    genre: 'Article de sociologie',
    paragraphs: ['## Un écart ancien', 'On lisait plus avant.'],
    publication: { author: 'Lou Petit, Université de Brest', license: 'CC BY-ND', source: 'https://revue.test/lecteurs', file: null, video: null, counter: 'https://revue.test/count.gif' },
    introduction: null,
  }
  const { container } = render(<LIBRARY.Scene exercises={[]} current={null} document={article} />)

  expect(screen.getByRole('heading', { name: 'Un écart ancien' })).toBeInTheDocument()
  expect(screen.getByText(/Lou Petit, Université de Brest/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'l’article original' })).toHaveAttribute('href', 'https://revue.test/lecteurs')
  expect(container.querySelector('img')).toHaveAttribute('src', 'https://revue.test/count.gif')
})

it('suit le déroulé d’un document court du DALF, avec un temps adapté au nombre de questions', () => {
  vi.useFakeTimers()
  vi.stubGlobal('Audio', FakeAudio)
  const exercises = ['De quoi parle-t-on ?', 'Que veut Léa ?'].map((sentence, index) => ({ ...EXERCISE, id: index, document: SHOW, sentence }))
  render(<RADIO.Scene exercises={exercises} current={exercises[0]} document={SHOW} />)
  act(() => FakeAudio.last.onloadedmetadata?.())

  expect(screen.getByText(/Sami interroge Léa/)).toBeInTheDocument()
  expect(screen.getByText('Que veut Léa ?')).toBeInTheDocument()
  expect(screen.getByRole('timer')).toHaveTextContent(formatTime(30))

  act(() => vi.advanceTimersByTime(30_000))
  expect(screen.getByRole('progressbar', { name: 'Avancée de l’écoute' })).toBeInTheDocument()

  act(() => FakeAudio.last.onended?.())
  expect(screen.queryByRole('button', { name: /Lancer/ })).not.toBeInTheDocument()
  expect(screen.getByText(/Termine tes réponses/)).toBeInTheDocument()
  expect(screen.getByRole('timer')).toHaveTextContent(formatTime(50))
})

it('règle le volume pendant l’écoute, et s’en souvient', () => {
  vi.stubGlobal('Audio', FakeAudio)
  const user = { id: 1, email: 'joueuse@example.com', coins: 0, hero: null }
  const scene = (
    <AuthContext value={{ user, loading: false, signIn: vi.fn(), signOut: vi.fn(), updateCoins: vi.fn(), updateHero: vi.fn() }}>
      <SoundProvider>
        <RADIO.Scene exercises={[EXERCISE]} current={EXERCISE} document={SHOW} />
      </SoundProvider>
    </AuthContext>
  )
  const { unmount } = render(scene)

  fireEvent.click(screen.getByRole('button', { name: 'Baisser le son' }))
  expect(FakeAudio.last.volume).toBe(0.9)

  unmount()
  render(scene)
  expect(FakeAudio.last.volume).toBe(0.9)
  expect(screen.getByRole('slider', { name: 'Volume' })).toHaveValue('0.9')
})

it.each([['à la radio', RADIO, 'Lancer l’écoute'], ['au champ', FIELD, 'Écouter'], ['à l’académie', ACADEMY, 'Lancer l’écoute']])('baisse la musique pendant une émission, puis la remonte (%s)', (_, { Scene }, button) => {
  vi.stubGlobal('Audio', FakeAudio)
  const setQuiet = vi.fn()
  const exercise = { ...EXERCISE, place: 'radio' as const, document: SHOW }
  render(
    <SoundContext value={{ ...SILENCE, setQuiet }}>
      <Scene exercises={[exercise]} current={exercise} document={SHOW} />
    </SoundContext>,
  )
  act(() => FakeAudio.last.onloadedmetadata?.())
  expect(setQuiet).toHaveBeenLastCalledWith(false)

  fireEvent.click(screen.getByRole('button', { name: button }))
  expect(setQuiet).toHaveBeenLastCalledWith(true)

  // À la fin, le navigateur annonce d'abord une pause.
  act(() => {
    FakeAudio.last.onpause?.()
    FakeAudio.last.onended?.()
  })
  expect(setQuiet).toHaveBeenLastCalledWith(false)
})

it('corrige une réponse rédigée avec la grille, et accepte une idée dite autrement', async () => {
  const open = { ...EXERCISE, sentence: 'Pourquoi réparer ?', choices: [], ideasNeeded: 1 }
  const missed = {
    ...open,
    answer: 'On jette moins.',
    correct: false,
    solution: 'Pour réduire les déchets.',
    explanation: 'Le maire en parle.',
    source: 'https://radio.test',
    ideas: [{ label: 'réduire les déchets', found: false }],
  }
  const series = { ...STARTED, exercises: [open] }
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    if (String(url).endsWith('/quests')) return new Response(JSON.stringify([QUEST]))
    const exercises = String(url).endsWith('/claims') ? [{ ...missed, correct: true }] : [missed]
    const answered = String(url).includes('/api/series/') ? { ...series, finished: true, exercises } : series

    return new Response(JSON.stringify({ series: answered, coins: 0, paidSeriesLeft: 3 }))
  })
  renderPage(BRIDGE)
  await enter('Reprendre ma série')

  const button = await screen.findByRole('button', { name: 'Valider ma réponse' })
  expect(button).toBeDisabled()
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'On jette moins.' } })
  fireEvent.click(button)

  expect(await screen.findByText('Il manque quelque chose')).toBeInTheDocument()
  expect(screen.getByRole('img', { name: 'absente' })).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Si, je l’ai dit avec d’autres mots' }))

  expect(await screen.findByText('Bien vu !')).toBeInTheDocument()
  expect(fetchMock).toHaveBeenCalledWith('/api/series/5/claims', expect.objectContaining({ method: 'POST' }))
})

it('laisse réclamer une idée après l’examen, quand la correction s’affiche enfin', async () => {
  const missed = {
    ...EXERCISE,
    answer: 'On jette moins.',
    correct: false,
    solution: 'Pour réduire les déchets.',
    choices: [],
    ideasNeeded: 1,
    ideas: [{ label: 'réduire les déchets', found: false }],
  }
  const finish = (exercise: object) => ({ ...STARTED, finished: true, coinsEarned: 0, exercises: [exercise] })
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    if (String(url).endsWith('/quests')) return new Response(JSON.stringify([{ ...QUEST, place: 'academy' }]))
    if (String(url).endsWith('/day')) return new Response(JSON.stringify(DAY))
    const claimed = String(url).endsWith('/claims')
    const series = String(url).endsWith('/answers') ? finish(missed) : { ...STARTED, exercises: [{ ...missed, answer: null, ideas: null }] }

    return new Response(JSON.stringify({ series: claimed ? finish({ ...missed, correct: true }) : series, coins: 0, paidSeriesLeft: 3 }))
  })
  renderPage(ACADEMY)
  await enter('Reprendre ma série')

  fireEvent.change(await screen.findByRole('textbox'), { target: { value: 'On jette moins.' } })
  fireEvent.click(screen.getByRole('button', { name: 'Valider ma réponse' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Si, je l’ai dit avec d’autres mots' }))

  expect(await screen.findByText('✓ Juste')).toBeInTheDocument()
  expect(fetchMock).toHaveBeenCalledWith('/api/series/5/claims', expect.objectContaining({ method: 'POST' }))
})

it('montre une vidéo sans la copier, et garde le texte pour la fin', () => {
  const document = { ...SHOW, publication: { ...SHOW.publication, file: null, video: 'abc123' } }
  render(<RADIO.Scene exercises={[EXERCISE]} current={EXERCISE} document={document} />)

  expect(screen.getByTitle(SHOW.title)).toHaveAttribute('src', expect.stringContaining('youtube-nocookie.com/embed/abc123'))
  expect(screen.queryByText('La photo est vraie.')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Écouter' })).not.toBeInTheDocument()
})

it('revient en arrière pour réentendre une phrase', () => {
  vi.stubGlobal('Audio', FakeAudio)
  render(<RADIO.Scene exercises={[EXERCISE]} current={EXERCISE} document={SHOW} />)

  fireEvent.click(screen.getByRole('button', { name: 'Écouter à mon rythme, sans chrono' }))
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
  const document = { title: 'Lire pour rien', genre: 'Essai', paragraphs: ['Je lis.'], publication: null, introduction: null }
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

  expect(await screen.findByText(/tu pourras laisser tomber la nuit/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Nouveaux exercices|Clouer à la lanterne/ })).not.toBeInTheDocument()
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

it('laisse passer l’examen du jour même la nuit, une seule fois', async () => {
  const night = { isNight: true, placesLeft: [] }
  renderExercises(ACADEMY, null, vi.fn(), 1, FINISHED, night)

  expect(await screen.findByRole('button', { name: 'Composer aux bougies' })).toBeEnabled()
  expect(screen.getByText('Un examen par jour, payé en entier')).toBeInTheDocument()

  cleanup()
  renderExercises(ACADEMY, null, vi.fn(), 0, FINISHED, night)

  expect(await screen.findByText('Examen du jour passé')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Composer aux bougies' })).not.toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'L’entraînement de nuit' })).not.toBeInTheDocument()
})
