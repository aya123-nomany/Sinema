import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import IntroAnimation from './components/IntroAnimation';
import TrailerModal from './components/TrailerModal';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import AddMoviePage from './pages/AddMoviePage';
import MovieDetailPage from './pages/MovieDetailPage';
import WatchlistPage from './pages/WatchlistPage';
import { storageService } from './services/storage';

export default function App() {
  // L'animation d'intro se joue automatiquement à la première visite par session
  const [showIntro, setShowIntro] = useState(() => !storageService.hasSeenIntro());
  const [activeTrailerMovie, setActiveTrailerMovie] = useState(null);

  const handleIntroComplete = () => {
    storageService.markIntroSeen();
    setShowIntro(false);
  };

  const handleReplayIntro = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setShowIntro(true);
  };

  const handleOpenTrailer = (movie) => {
    setActiveTrailerMovie(movie);
  };

  const handleCloseTrailer = () => {
    setActiveTrailerMovie(null);
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#0A0608] text-white flex flex-col selection:bg-[#D40B01] selection:text-white">
        
        {/* Intro Netflix Cinématique 3D */}
        {showIntro && (
          <IntroAnimation onComplete={handleIntroComplete} />
        )}

        {/* Barre de navigation supérieure */}
        <Navbar onReplayIntro={handleReplayIntro} />

        {/* Contenu principal et routage */}
        <main className="flex-grow">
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
              element={<AddMoviePage />} 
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
        </main>

        {/* Modal de lecture de bande-annonce */}
        {activeTrailerMovie && (
          <TrailerModal 
            movie={activeTrailerMovie} 
            onClose={handleCloseTrailer} 
          />
        )}

        {/* Pied de page cinématique */}
        <Footer onReplayIntro={handleReplayIntro} />

      </div>
    </BrowserRouter>
  );
}
