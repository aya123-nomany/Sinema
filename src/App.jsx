import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import IntroAnimation from './components/IntroAnimation';
import HomePage from './pages/HomePage';

const SearchPage = lazy(() => import('./pages/SearchPage'));
const AddMoviePage = lazy(() => import('./pages/AddMoviePage'));
const MovieDetailPage = lazy(() => import('./pages/MovieDetailPage'));
const WatchlistPage = lazy(() => import('./pages/WatchlistPage'));
const TrailerModal = lazy(() => import('./components/TrailerModal'));

export default function App() {
  // Joue l'intro à chaque chargement/actualisation de la page d'accueil (/) uniquement
  const [showIntro, setShowIntro] = useState(() => window.location.pathname === '/');
  const [playerState, setPlayerState] = useState({ movie: null, mode: 'auto' });

  useEffect(() => {
    const loadFonts = () => {
      import('./utils/loadExtraFonts').catch(() => {});
    };
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(loadFonts, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(loadFonts, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleIntroComplete = () => {
    setShowIntro(false);
  };

  const handleOpenTrailer = (movie, mode = 'auto') => {
    setPlayerState({ movie, mode });
  };

  const handleCloseTrailer = () => {
    setPlayerState({ movie: null, mode: 'auto' });
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-transparent text-[#18181B] flex flex-col selection:bg-[#D40B01] selection:text-white">
        
        {/* Intro Cinématique Vidéo (uniquement à l'actualisation de /) */}
        {showIntro && (
          <IntroAnimation onComplete={handleIntroComplete} />
        )}

        {/* Barre de navigation supérieure */}
        <Navbar />

        {/* Contenu principal et routage */}
        <main className="flex-grow">
          <Suspense fallback={<div className="min-h-screen" aria-hidden="true" />}>
            <Routes>
              <Route 
                path="/" 
                element={<HomePage onOpenTrailer={handleOpenTrailer} />} 
              />
              <Route 
                path="/recherche" 
                element={<SearchPage onOpenTrailer={handleOpenTrailer} />} 
              />
              <Route 
                path="/ajouter" 
                element={<AddMoviePage onOpenTrailer={handleOpenTrailer} />} 
              />
              <Route 
                path="/film/:id" 
                element={<MovieDetailPage onOpenTrailer={handleOpenTrailer} />} 
              />
              <Route 
                path="/watchlist" 
                element={<WatchlistPage onOpenTrailer={handleOpenTrailer} />} 
              />
              {/* Redirection des routes inconnues vers l'accueil */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>

        {/* Modal de lecture Film Complet / Bande-annonce */}
        {playerState.movie && (
          <Suspense fallback={null}>
            <TrailerModal 
              movie={playerState.movie}
              initialMode={playerState.mode}
              onClose={handleCloseTrailer} 
            />
          </Suspense>
        )}

        {/* Pied de page cinématique */}
        <Footer />

      </div>
    </BrowserRouter>
  );
}
