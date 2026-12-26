import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { DemoBanner } from './components/DemoBanner';
import { Footer } from './components/Footer';
import { LoginDialog } from './components/LoginDialog';
import { Navbar } from './components/Navbar';
import { ToastAnnouncer } from './components/ToastAnnouncer';
import { PlatformProvider } from './context/PlatformContext';
import { AdminPanelPage } from './pages/AdminPanelPage';
import { CatalogPage } from './pages/CatalogPage';
import { GrammarDetailPage } from './pages/GrammarDetailPage';
import { LandingPage } from './pages/LandingPage';
import { ReadingDetailPage } from './pages/ReadingDetailPage';
import { TutorPanelPage } from './pages/TutorPanelPage';

export function App() {
  return (
    <PlatformProvider>
      <HashRouter>
        <div className="flex min-h-dvh flex-col bg-paper text-ink">
          <DemoBanner />
          <Navbar />
          <main id="main-content" tabIndex={-1} className="grow focus:outline-none">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/katalog" element={<CatalogPage />} />
              <Route path="/lektura/:id" element={<ReadingDetailPage />} />
              <Route path="/gramatyka/:id" element={<GrammarDetailPage />} />
              <Route path="/korepetytor" element={<TutorPanelPage />} />
              <Route path="/admin" element={<AdminPanelPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <LoginDialog />
          <ToastAnnouncer />
        </div>
      </HashRouter>
    </PlatformProvider>
  );
}

export default App;
