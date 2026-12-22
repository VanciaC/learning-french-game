import { NavLink, Route, Routes } from 'react-router'
import { useAuth } from './auth/AuthContext'
import QuestList from './components/QuestList'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import RequireAuth from './auth/RequireAuth'

function App() {
  const { user, signOut } = useAuth()

  return (
    <main>
      <h1>L'atelier DALF 🧶</h1>
      <nav>
        {user ? (
          <>
            <NavLink to="/">Quêtes</NavLink> · {user.email} · 🧶 {user.yarn} pelotes{' '}
            <button type="button" onClick={signOut}>Se déconnecter</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Connexion</NavLink> · <NavLink to="/register">Inscription</NavLink>
          </>
        )}
      </nav>
      <Routes>
        <Route element={<RequireAuth />}>
          <Route path="/" element={<QuestList />} />
        </Route>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </main>
  )
}

export default App