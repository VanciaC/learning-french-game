import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'
import { AuthProvider } from './auth/AuthProvider'

const USER = { id: 1, email: 'joueuse@example.com', coins: 15 }

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.clear()
})

function mockApi(responses: Record<string, { status: number; body: unknown }>) {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const { status, body } = responses[String(url)] ?? { status: 200, body: [] }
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
      body: [{ id: 1, title: 'Synthèse express', description: 'Rédige une synthèse.', skill: 'écrit', place: 'gazette', rewardCoins: 15, completed: false, paidSeriesLeft: 1 }],
    },
  })
  renderApp('/')

  expect(await screen.findByRole('button', { name: 'La gazette, encore 1 série payée' })).toBeInTheDocument()
})

it('met les sorties d’un lieu dans la barre du haut', async () => {
  localStorage.setItem('token', 'faux-token')
  mockApi({ '/api/me': { status: 200, body: USER } })
  renderApp('/mercerie')

  expect(await screen.findByRole('link', { name: 'Retour au village' })).toHaveAttribute('href', '/')
  expect(screen.getByRole('link', { name: 'Aller : Atelier' })).toHaveAttribute('href', '/atelier')
})
