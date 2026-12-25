import { createContext, useContext } from 'react'
import type { Hero } from '../types/Hero'
import type { User } from '../types/User'

type AuthContextValue = {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => void
  updateCoins: (coins: number) => void
  updateHero: (hero: Hero) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth doit être utilisé dans AuthProvider')
  return context
}