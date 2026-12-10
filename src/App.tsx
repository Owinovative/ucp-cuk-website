import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ConnectPage } from './pages/ConnectPage'
import { ContributePage } from './pages/ContributePage'
import { HomePage } from './pages/HomePage'
import { LeaderPage } from './pages/LeaderPage'
import { ManifestoPage } from './pages/ManifestoPage'
import { MediaPage } from './pages/MediaPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { AdminLoginPage } from './admin/AdminLoginPage'
import { AdminDashboardPage } from './admin/AdminDashboardPage'
import { AdminRouteGuard } from './admin/AdminRouteGuard'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/leader" element={<LeaderPage />} />
          <Route path="/manifesto" element={<ManifestoPage />} />
          <Route path="/media" element={<MediaPage />} />
          <Route path="/contribute" element={<ContributePage />} />
          <Route path="/connect" element={<ConnectPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route element={<AdminRouteGuard />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
