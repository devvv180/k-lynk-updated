import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import SignInPage from './pages/SignInPage'
import MainLayout from './pages/layouts/Mainlayout'
import GlobalRiskRadar from './pages/GlobalRiskRadar'
import SectorExplorer from './components/SectorExplorer'
import ERM from './pages/ERM'
import DRA from './pages/DRA'
import AssetRegistry from './pages/AssetRegistry'

function Protected({ children }: { children: React.ReactNode }) {
  const ok = localStorage.getItem('klynx_auth') === 'true'
  return ok ? <>{children}</> : <Navigate to="/signin" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public standalone pages */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/signin" element={<SignInPage />} />

        {/* Tool pages — all inside sidebar layout */}
        <Route path="/" element={<MainLayout />}>
          <Route path="global-risk-radar" element={<GlobalRiskRadar />} />
          <Route path="sector-risk-radar" element={<SectorExplorer />} />
          <Route path="erm" element={<Protected><ERM /></Protected>} />
          <Route path="dra" element={<Protected><DRA /></Protected>} />
          <Route path="asset-registry" element={<Protected><AssetRegistry /></Protected>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
