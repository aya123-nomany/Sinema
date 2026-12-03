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

export default function App() {
  // Joue l'intro à chaque chargement/actualisation de la page d'accueil (/) uniquement
  const [showIntro, setShowIntro] = useState(() => window.location.pathname === '/');
  const [playerState, setPlayerState] = useState({ movie: null, mode: 'auto' });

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
        </main>

        {/* Modal de lecture Film Complet / Bande-annonce */}
        {playerState.movie && (
          <TrailerModal 
            movie={playerState.movie}
            initialMode={playerState.mode}
            onClose={handleCloseTrailer} 
          />
        )}

        {/* Pied de page cinématique */}
        <Footer />

      </div>
    </BrowserRouter>
  );
}
