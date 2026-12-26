import type { User } from '../types/User'
import { sendJson } from './json'

/** Le mot de passe est bon, mais le lien du mail n'a pas encore été ouvert. */
export class UnconfirmedEmailError extends Error {}

export async function register(email: string, password: string): Promise<void> {
  const res = await sendJson('/api/register', 'POST', { email, password })

  if (res.ok) return
  if (res.status === 409) throw new Error('Cet email est déjà utilisé')
  if (res.status === 422) throw new Error('Email ou mot de passe invalide')
  if (res.status === 503) throw new Error('Le mail de confirmation n’est pas parti, réessaie dans quelques minutes')
  throw new Error('Une erreur est survenue, réessaie plus tard')
}

export async function login(email: string, password: string): Promise<string> {
  const res = await sendJson('/api/login', 'POST', { email, password })

  if (res.status === 401) throw new Error('Email ou mot de passe incorrect')
  if (res.status === 403) throw new UnconfirmedEmailError('Confirme d’abord ton adresse')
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