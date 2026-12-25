import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'
import { AuthProvider } from './auth/AuthProvider'
import { FIRST_LOOKS } from './hero/looks'
import type { User } from './types/User'

const USER: User = {
  id: 1,
  email: 'joueuse@example.com',
  coins: 15,
  hero: { name: 'Lou', gender: 'woman', look: FIRST_LOOKS.woman },
}

afterEach(() => {
  cleanup()
  sessionStorage.clear()
  vi.restoreAllMocks()
  localStorage.clear()
})

const DEFAULTS: Record<string, { status: number; body: unknown }> = {
  '/api/courses/fr-c1/day': { status: 200, body: { isNight: false, placesLeft: ['gazette'] } },
}

function mockApi(responses: Record<string, { status: number; body: unknown }>) {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const { status, body } = responses[String(url)] ?? DEFAULTS[String(url)] ?? { status: 200, body: [] }
    return new Response(JSON.stringify(body), { status })
  })
}

function renderApp(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  )
}

function submitForm(buttonName: string) {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: USER.email } })
  fireEvent.change(screen.getByLabelText(/Mot de passe/), { target: { value: 'motdepasse123' } })
  fireEvent.click(screen.getByRole('button', { name: buttonName }))
}

it('redirige vers la connexion après l’inscription', async () => {
  mockApi({ '/api/register': { status: 201, body: {} } })
  renderApp('/register')

  submitForm("S'inscrire")

  expect(await screen.findByRole('heading', { name: 'Me connecter' })).toBeInTheDocument()
})

it('affiche une erreur si l’email est déjà utilisé', async () => {
  mockApi({ '/api/register': { status: 409, body: {} } })
  renderApp('/register')

  submitForm("S'inscrire")

  expect(await screen.findByRole('alert')).toHaveTextContent('Cet email est déjà utilisé')
})

it('connecte la joueuse et affiche ses sous', async () => {
  mockApi({
    '/api/login': { status: 200, body: { token: 'faux-token' } },
    '/api/me': { status: 200, body: USER },
  })
  renderApp('/login')

  submitForm('Se connecter')

  expect(await screen.findByText(/15 sous/)).toBeInTheDocument()
  expect(localStorage.getItem('token')).toBe('faux-token')
})

it('affiche une erreur si le mot de passe est faux', async () => {
  mockApi({ '/api/login': { status: 401, body: {} } })
  renderApp('/login')

  submitForm('Se connecter')

  expect(await screen.findByRole('alert')).toHaveTextContent('Email ou mot de passe incorrect')
  expect(localStorage.getItem('token')).toBeNull()
})

it('déconnecte la joueuse et supprime le token', async () => {
  localStorage.setItem('token', 'faux-token')
  mockApi({ '/api/me': { status: 200, body: USER } })
  renderApp('/')

  fireEvent.click((await screen.findAllByRole('button', { name: 'Déconnexion' }))[0])

  expect(screen.getByRole('link', { name: 'Connexion' })).toBeInTheDocument()
  expect(localStorage.getItem('token')).toBeNull()
})

it('renvoie une visiteuse vers la connexion', async () => {
  mockApi({})
  renderApp('/')

  expect(await screen.findByRole('heading', { name: 'Me connecter' })).toBeInTheDocument()
})

it('garde la joueuse sur ses quêtes après un rechargement', async () => {
  localStorage.setItem('token', 'faux-token')
  mockApi({
    '/api/me': { status: 200, body: USER },
    '/api/courses/fr-c1/quests': {
      status: 200,
      body: [{ id: 1, title: 'Synthèse express', description: 'Rédige une synthèse.', skill: 'écrit', place: 'gazette', rewardCoins: 15, completed: false, paidSeriesLeft: 1, paidSeriesPerDay: 3 }],
    },
  })
  renderApp('/')

  expect(await screen.findByRole('button', { name: 'La gazette, encore 1 série' })).toBeInTheDocument()
})

it('met les sorties d’un lieu dans la barre du haut', async () => {
  localStorage.setItem('token', 'faux-token')
  mockApi({ '/api/me': { status: 200, body: USER } })
  renderApp('/mercerie')

  expect(await screen.findByRole('link', { name: 'Retour au village' })).toHaveAttribute('href', '/')
  expect(screen.getByRole('link', { name: 'Aller : Atelier' })).toHaveAttribute('href', '/atelier')
})

it('fait connaissance avec Lucette avant d’ouvrir le village', async () => {
  const hero = { name: 'Sam', gender: 'man', look: FIRST_LOOKS.man }
  localStorage.setItem('token', 'faux-token')
  mockApi({ '/api/me': { status: 200, body: { ...USER, hero: null } }, '/api/me/hero': { status: 201, body: hero } })
  renderApp('/')

  fireEvent.click(await screen.findByRole('button', { name: /Bonjour, Lucette/ }))
  fireEvent.click(screen.getByRole('button', { name: /Et ça mène où/ }))
  fireEvent.click(screen.getByRole('button', { name: /Ça me plaît/ }))
  fireEvent.change(screen.getByLabelText(/Je m’appelle/), { target: { value: ' Sam ' } })
  fireEvent.click(screen.getByRole('button', { name: 'C’est mon prénom' }))

  expect(screen.getByRole('figure')).toHaveTextContent('Enchantée, Sam')
  expect(screen.getByRole('button', { name: /C’est bien moi/ })).toBeDisabled()

  fireEvent.click(screen.getByRole('button', { name: 'Un homme' }))
  fireEvent.click(screen.getByRole('button', { name: 'En pics' }))
  fireEvent.click(screen.getByRole('button', { name: /C’est bien moi/ }))

  expect(await screen.findByText('Sam')).toHaveClass('hero-name')
  expect(screen.getByRole('figure')).toHaveTextContent(/Te voilà arrivé chez toi, Sam/)
  expect(fetch).toHaveBeenCalledWith('/api/me/hero', expect.objectContaining({
    method: 'POST',
    body: JSON.stringify({ ...hero, look: { ...hero.look, haircut: 'spiky' } }),
  }))

  fireEvent.click(screen.getByRole('button', { name: 'Entrer au village' }))

  expect(screen.getByRole('button', { name: 'Mon atelier' })).toBeInTheDocument()
})

it('change de look depuis les réglages, sans pouvoir changer de genre', async () => {
  localStorage.setItem('token', 'faux-token')
  const updated = { ...USER.hero, name: 'Louise' }
  mockApi({ '/api/me': { status: 200, body: USER }, '/api/me/hero': { status: 200, body: updated } })
  renderApp('/')

  fireEvent.click(await screen.findByRole('button', { name: 'Changer de look', hidden: true }))

  expect(screen.queryByRole('button', { name: 'Un homme' })).not.toBeInTheDocument()

  fireEvent.change(screen.getByLabelText('Mon prénom'), { target: { value: 'Louise' } })
  fireEvent.click(screen.getByRole('button', { name: 'Tresses' }))
  fireEvent.click(screen.getByRole('button', { name: 'Mes lunettes : Avec' }))
  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Mon atelier' }))

  await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(screen.getByRole('figure')).toHaveTextContent('Louise')
  expect(fetch).toHaveBeenCalledWith('/api/me/hero', expect.objectContaining({
    method: 'PATCH',
    body: JSON.stringify({ name: 'Louise', look: { ...FIRST_LOOKS.woman, haircut: 'braids', glasses: true } }),
  }))
})
