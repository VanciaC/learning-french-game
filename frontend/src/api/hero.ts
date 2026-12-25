import type { Hero } from '../types/Hero'
import { authFetch } from './authFetch'

async function send(method: 'POST' | 'PATCH', body: Partial<Hero>): Promise<Hero> {
  const res = await authFetch('/api/me/hero', method, body)

  if (res.status === 422) throw new Error('Ce prénom ne passe pas : des lettres et des chiffres, 20 au maximum')
  if (!res.ok) throw new Error('Ton personnage n’a pas été enregistré, réessaie')

  return res.json()
}

export const createHero = (hero: Hero) => send('POST', hero)

/** Le genre ne part pas : il ne change plus. */
export const updateHero = ({ name, look }: Hero) => send('PATCH', { name, look })
