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

function fillPasswords() {
  for (const field of document.querySelectorAll('input[type=password]')) {
    fireEvent.change(field, { target: { value: 'motdepasse123' } })
  }
}

function submitForm(buttonName: string) {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: USER.email } })
  fillPasswords()
  fireEvent.click(screen.getByRole('button', { name: buttonName }))
}

it('demande d’ouvrir le lien du mail après l’inscription', async () => {
  mockApi({ '/api/register': { status: 201, body: {} }, '/api/confirmation-mails': { status: 202, body: null } })
  renderApp('/register')

  submitForm('Créer mon compte')

  expect(await screen.findByText(/un mail vient de partir/)).toBeInTheDocument()
  expect(screen.getByText(USER.email)).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Renvoyer le mail' }))
  expect(await screen.findByText(/C’est reparti/)).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Aller à la connexion' }))
  expect(await screen.findByRole('heading', { name: 'Te revoilà !' })).toBeInTheDocument()
})

it('prévient si le mail de confirmation n’est pas parti', async () => {
  mockApi({ '/api/register': { status: 503, body: {} } })
  renderApp('/register')

  submitForm('Créer mon compte')

  expect(await screen.findByRole('alert')).toHaveTextContent('Le mail de confirmation n’est pas parti')
})

it('confirme le compte avec le lien du mail, puis mène à la connexion', async () => {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 204 }))
  renderApp('/confirmer-mon-compte?_hash=abc&compte=1')

  expect(await screen.findByText(/bien créé et confirmé/)).toBeInTheDocument()
  expect(fetchMock).toHaveBeenCalledWith('/api/confirmation', expect.objectContaining({
    method: 'PUT',
    body: JSON.stringify({ link: '/confirmer-mon-compte?_hash=abc&compte=1' }),
  }))
})

it('explique quoi faire quand le lien de confirmation est trop vieux', async () => {
  mockApi({ '/api/confirmation': { status: 410, body: {} } })
  renderApp('/confirmer-mon-compte?compte=1')

  expect(await screen.findByText(/je t’en enverrai un autre/)).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Aller à la connexion' }))
  expect(await screen.findByRole('heading', { name: 'Te revoilà !' })).toBeInTheDocument()
})

it('propose de renvoyer le mail à une joueuse qui n’a pas confirmé', async () => {
  mockApi({ '/api/login': { status: 403, body: {} } })
  renderApp('/login')

  submitForm('Se connecter')

  expect(await screen.findByText(/attend sa confirmation/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Renvoyer le mail' })).toBeInTheDocument()
  expect(localStorage.getItem('token')).toBeNull()
})

it('n’inscrit personne tant que les deux mots de passe sont différents', () => {
  mockApi({})
  renderApp('/register')

  fireEvent.change(screen.getByLabelText(/^Mot de passe/), { target: { value: 'motdepasse123' } })
  fireEvent.change(screen.getByLabelText('Confirme ton mot de passe'), { target: { value: 'motdepasse12' } })

  expect(screen.getByRole('button', { name: 'Créer mon compte' })).toBeDisabled()
})

it('affiche une erreur si l’email est déjà utilisé', async () => {
  mockApi({ '/api/register': { status: 409, body: {} } })
  renderApp('/register')

  submitForm('Créer mon compte')

  expect(await screen.findByRole('alert')).toHaveTextContent('Cet email est déjà utilisé')
})

it('connecte la joueuse et affiche ses sous', async () => {
  mockApi({
    '/api/login': { status: 200, body: { token: 'faux-token' } },
    '/api/me': { status: 200, body: USER },
  })
  renderApp('/login')

  submitForm('Se connecter')

  expect(await screen.findByRole('navigation', { name: 'Compte' })).toHaveTextContent('15 sous')
  expect(localStorage.getItem('token')).toBe('faux-token')
})

it('affiche une erreur si le mot de passe est faux', async () => {
  mockApi({ '/api/login': { status: 401, body: {} } })
  renderApp('/login')

  submitForm('Se connecter')

  expect(await screen.findByRole('alert')).toHaveTextContent('Email ou mot de passe incorrect')
  expect(localStorage.getItem('token')).toBeNull()
})

it('demande d’attendre après trop d’essais', async () => {
  mockApi({ '/api/login': { status: 429, body: {} } })
  renderApp('/login')

  submitForm('Se connecter')

  expect(await screen.findByRole('alert')).toHaveTextContent('Trop d’essais')
})

it('déconnecte la joueuse et supprime le token', async () => {
  localStorage.setItem('token', 'faux-token')
  mockApi({ '/api/me': { status: 200, body: USER } })
  renderApp('/')

  fireEvent.click((await screen.findAllByRole('button', { name: 'Déconnexion' }))[0])

  expect(screen.getByRole('link', { name: 'Se connecter' })).toBeInTheDocument()
  expect(localStorage.getItem('token')).toBeNull()
})

it('envoie un lien pour un mot de passe oublié', async () => {
  mockApi({ '/api/password-resets': { status: 202, body: null } })
  renderApp('/login')

  fireEvent.click(screen.getByRole('link', { name: 'Mot de passe oublié ?' }))
  submitForm('Recevoir le lien')

  expect(await screen.findByText(/le lien arrive dans quelques minutes/)).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Revenir à la connexion' }))
  expect(await screen.findByRole('heading', { name: 'Te revoilà !' })).toBeInTheDocument()
})

it('enregistre le nouveau mot de passe, puis ramène à la connexion', async () => {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 204 }))
  renderApp('/nouveau-mot-de-passe/un-lien')

  fillPasswords()
  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

  expect(await screen.findByText(/Entre avec ton nouveau mot de passe/)).toBeInTheDocument()
  expect(fetchMock).toHaveBeenCalledWith('/api/password', expect.objectContaining({
    method: 'PUT',
    body: JSON.stringify({ token: 'un-lien', password: 'motdepasse123' }),
  }))
})

it('explique pourquoi un vieux lien ne marche plus', async () => {
  mockApi({ '/api/password': { status: 410, body: {} } })
  renderApp('/nouveau-mot-de-passe/un-vieux-lien')

  fillPasswords()
  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Ce lien ne marche plus')
  expect(screen.getByRole('link', { name: 'Demander un autre lien' })).toBeInTheDocument()
})

it.each(['/', '/atelier'])('montre l’accueil à une visiteuse sur %s', async (path) => {
  mockApi({})
  renderApp(path)

  expect(await screen.findByRole('link', { name: 'Se connecter' })).toHaveAttribute('href', '/login')
  expect(screen.getByRole('link', { name: 'S’inscrire' })).toHaveAttribute('href', '/register')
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
