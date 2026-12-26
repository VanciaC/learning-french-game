import { act, cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { fetchMe } from '../api/auth'
import { useAuth } from './AuthContext'
import { AuthProvider } from './AuthProvider'

vi.mock('../api/auth')

function Name() {
  const { user, loading } = useAuth()

  return <p>{loading ? 'chargement' : (user?.email ?? 'personne')}</p>
}

beforeEach(() => localStorage.setItem('token', 'jeton'))
afterEach(() => {
  cleanup()
  localStorage.clear()
})

it('reconnecte la joueuse dès qu’Internet revient', async () => {
  vi.mocked(fetchMe)
    .mockRejectedValueOnce(new TypeError('Failed to fetch'))
    .mockResolvedValueOnce({ id: 1, email: 'joueuse@example.com', coins: 0, hero: null })
  render(<AuthProvider><Name /></AuthProvider>)
  expect(await screen.findByText('personne')).toBeInTheDocument()

  act(() => void window.dispatchEvent(new Event('online')))

  expect(await screen.findByText('joueuse@example.com')).toBeInTheDocument()
})

it('oublie un jeton refusé', async () => {
  vi.mocked(fetchMe).mockResolvedValueOnce(null)
  render(<AuthProvider><Name /></AuthProvider>)

  expect(await screen.findByText('personne')).toBeInTheDocument()
  expect(localStorage.getItem('token')).toBeNull()
})
