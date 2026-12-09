import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ConnectPage } from './pages/ConnectPage'
import { ContributePage } from './pages/ContributePage'
import { HomePage } from './pages/HomePage'
import { LeaderPage } from './pages/LeaderPage'
import { ManifestoPage } from './pages/ManifestoPage'
import { MediaPage } from './pages/MediaPage'
import { NotFoundPage } from './pages/NotFoundPage'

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
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
