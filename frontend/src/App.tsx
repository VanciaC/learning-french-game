import { Route, Routes } from 'react-router'
import RequireAuth from './auth/RequireAuth'
import NotebookLayer from './components/Notebook/NotebookLayer'
import OfflineNotice from './components/OfflineNotice/OfflineNotice'
import Topbar from './components/Topbar/Topbar'
import UpdateNotice from './components/UpdateNotice/UpdateNotice'
import ConfirmEmailPage from './pages/ConfirmEmailPage'
import LoginPage from './pages/LoginPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import RegisterPage from './pages/RegisterPage'
import VillagePage from './pages/VillagePage/VillagePage'
import LessonsPage from './pages/LessonsPage/LessonsPage'
import ShopPage from './pages/ShopPage/ShopPage'
import WorkshopPage from './pages/WorkshopPage/WorkshopPage'
import SewingGamePage from './pages/SewingGamePage'
import { GAMES } from './exercises/games'
import ExercisePage from './pages/ExercisePage/ExercisePage'
import { NotebookProvider } from './notebook/NotebookProvider'
import { LESSONS_PATH } from './lessons/lessons'
import { getPlace } from './village/places'

function App() {
  return (
    <NotebookProvider>
      <Topbar />
      <main>
        <Routes>
          <Route element={<RequireAuth />}>
            <Route path="/" element={<VillagePage />} />
            <Route path="/mercerie" element={<ShopPage />} />
            <Route path="/atelier" element={<WorkshopPage />} />
            <Route path="/atelier/creations/:id" element={<SewingGamePage />} />
            <Route path={LESSONS_PATH} element={<LessonsPage />} />
            {GAMES.map((game) => (
              <Route
                key={game.placeId}
                path={getPlace(game.placeId).path}
                element={<ExercisePage key={game.placeId} game={game} />}
              />
            ))}
          </Route>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/confirmer-mon-compte" element={<ConfirmEmailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/mot-de-passe-oublie" element={<ForgotPasswordPage />} />
          <Route path="/nouveau-mot-de-passe/:token" element={<ResetPasswordPage />} />
        </Routes>
      </main>
      <OfflineNotice />
      <UpdateNotice />
      <NotebookLayer />
    </NotebookProvider>
  )
}

export default App
