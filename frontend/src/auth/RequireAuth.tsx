import { Navigate, Outlet, useLocation } from 'react-router'
import { HeroProvider } from '../hero/HeroProvider'
import HomePage from '../pages/HomePage/HomePage'
import WelcomePage from '../pages/WelcomePage/WelcomePage'
import { useAuth } from './AuthContext'

/** Le village demande un compte, puis un personnage. Sans compte, on s'arrête à l'accueil. */
function RequireAuth() {
  const { user, loading, updateHero } = useAuth()
  const { pathname } = useLocation()

  if (loading) return <p>Chargement...</p>
  if (!user) return pathname === '/' ? <HomePage /> : <Navigate to="/" replace />
  if (!user.hero) return <WelcomePage onArrive={updateHero} />

  return <HeroProvider hero={user.hero}><Outlet /></HeroProvider>
}

export default RequireAuth
