import type { User } from '../types/User'

export async function register(email: string, password: string): Promise<void> {
  const res = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  if (res.ok) return
  if (res.status === 409) throw new Error('Cet email est déjà utilisé')
  if (res.status === 422) throw new Error('Email ou mot de passe invalide')
  throw new Error('Une erreur est survenue, réessaie plus tard')
}

export async function login(email: string, password: string): Promise<string> {
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  if (res.status === 401) throw new Error('Email ou mot de passe incorrect')
  if (res.status === 429) throw new Error('Trop d’essais. Attends cinq minutes, puis réessaie.')
  if (!res.ok) throw new Error('Une erreur est survenue, réessaie plus tard')

  const data: { token: string } = await res.json()
  return data.token
}

export async function fetchMe(token: string): Promise<User | null> {
  const res = await fetch('/api/me', {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (res.status === 401) return null
  if (!res.ok) throw new Error('Impossible de charger ton profil')

  return res.json()
}