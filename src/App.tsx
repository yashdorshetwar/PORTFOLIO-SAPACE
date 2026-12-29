import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import PortfolioNav from './components/portfolio/PortfolioNav';
import PortfolioFooter from './components/portfolio/PortfolioFooter';
import FloatingStars from './components/portfolio/FloatingStars';
import TerminalSfxController from './components/portfolio/TerminalSfxController';
import PortfolioScrollPage from './pages/portfolio/PortfolioScrollPage';

// Scroll to top component
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

function App() {
  return (
    <Router>
      <ScrollToTop />
      <div className="min-h-screen bg-space relative">
        <FloatingStars />
        <TerminalSfxController />
        <div className="relative z-10">
          <PortfolioNav />
          <Routes>
            <Route path="/" element={<PortfolioScrollPage />} />
            {/* Unknown paths, including old bookmarked pages, go to the portfolio */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <PortfolioFooter />
        </div>
      </div>
    </Router>
  );
}

export default App;
