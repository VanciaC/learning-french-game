import { Navigate, Outlet } from 'react-router'
import { HeroProvider } from '../hero/HeroProvider'
import WelcomePage from '../pages/WelcomePage/WelcomePage'
import { useAuth } from './AuthContext'

/** Le village demande un compte, puis un personnage. */
function RequireAuth() {
  const { user, loading, updateHero } = useAuth()

  if (loading) return <p>Chargement...</p>
  if (!user) return <Navigate to="/login" replace />
  if (!user.hero) return <WelcomePage onArrive={updateHero} />

  return <HeroProvider hero={user.hero}><Outlet /></HeroProvider>
}

export default RequireAuth
