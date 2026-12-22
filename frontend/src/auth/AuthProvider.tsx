import { useEffect, useState, type ReactNode } from 'react'
import { fetchMe, login } from '../api/auth'
import type { User } from '../types/User'
import { AuthContext } from './AuthContext'

const TOKEN_KEY = 'token'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) return

    fetchMe(token)
      .then((me) => {
        if (!me) localStorage.removeItem(TOKEN_KEY)
        setUser(me)
      })
      .catch(() => setUser(null))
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
    setUser(null)
  }

  return <AuthContext value={{ user, signIn, signOut }}>{children}</AuthContext>
}