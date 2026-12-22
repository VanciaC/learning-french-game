import { Navigate, Outlet } from 'react-router'
import { useAuth } from './AuthContext'

function RequireAuth() {
  const { user, loading } = useAuth()

  if (loading) return <p>Chargement...</p>
  if (!user) return <Navigate to="/login" replace />

  return <Outlet />
}

export default RequireAuth