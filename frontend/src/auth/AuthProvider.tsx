import { useEffect, useState, type ReactNode } from 'react'
import { fetchMe, login } from '../api/auth'
import type { Hero } from '../types/Hero'
import type { User } from '../types/User'
import { AuthContext } from './AuthContext'
import { forgetDay } from '../village/lastDay'

const TOKEN_KEY = 'token'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(() => localStorage.getItem(TOKEN_KEY) !== null)

  useEffect(() => {
    function loadUser() {
      const token = localStorage.getItem(TOKEN_KEY)
      if (!token) return

      fetchMe(token)
        .then((me) => {
          if (!me) localStorage.removeItem(TOKEN_KEY)
          setUser(me)
          window.removeEventListener('online', loadUser)
        })
        // Sans réseau, le jeton reste gardé : on réessaie dès qu'Internet revient.
        .catch(() => window.addEventListener('online', loadUser))
        .finally(() => setLoading(false))
    }

    loadUser()

    return () => window.removeEventListener('online', loadUser)
  }, [])

  async function signIn(email: string, password: string) {
    const token = await login(email, password)
    const me = await fetchMe(token)
    if (!me) throw new Error('Impossible de charger ton profil')

    localStorage.setItem(TOKEN_KEY, token)
    setUser(me)
  }

  function signOut() {
    localStorage.removeItem(TOKEN_KEY)
    forgetDay()
    setUser(null)
  }

  function updateCoins(coins: number) {
    setUser((current) => current && { ...current, coins })
  }

  function updateHero(hero: Hero) {
    setUser((current) => current && { ...current, hero })
  }

  return <AuthContext value={{ user, loading, signIn, signOut, updateCoins, updateHero }}>{children}</AuthContext>
}