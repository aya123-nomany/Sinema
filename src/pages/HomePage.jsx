import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import HeroBanner from '../components/HeroBanner';
import MovieRow from '../components/MovieRow';
import MovieCard from '../components/MovieCard';
import GenreBar from '../components/GenreBar';
import { tmdbApi } from '../services/tmdbApi';
import { archiveApi } from '../services/archiveApi';
import { INITIAL_MOVIES } from '../data/moviesData';
import { storageService } from '../services/storage';

export default function HomePage({ onOpenTrailer }) {
  const [modernMovies, setModernMovies] = useState(() => [
    ...storageService.getCustomMovies(),
    ...INITIAL_MOVIES
  ]);
  const [archiveMovies, setArchiveMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState('Tous');
  const [watchlistVersion, setWatchlistVersion] = useState(0);

  const loadMovies = async () => {
    try {
      // Mettre à jour les films locaux/TMDb immédiatement sans bloquer sur Internet Archive
      tmdbApi.getPopularMovies()
        .then((modern) => {
          if (modern && modern.length > 0) setModernMovies(modern);
        })
        .catch((err) => console.error('Erreur chargement films TMDb:', err));
    } catch (err) {
      console.error('Erreur chargement films:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMovies();

    let cancelled = false;
    const loadArchive = () => {
      archiveApi.getPublicDomainMovies(16)
        .then((classics) => {
          if (!cancelled && classics && classics.length > 0) {
            setArchiveMovies(classics);
          }
        })
        .catch((err) => console.error('Erreur chargement archives:', err));
    };

    let idleHandle = null;
    let timerHandle = null;
    if (typeof window.requestIdleCallback === 'function') {
      idleHandle = window.requestIdleCallback(loadArchive, { timeout: 1500 });
    } else {
      timerHandle = setTimeout(loadArchive, 400);
    }

    const handleCustomUpdate = () => loadMovies();
    window.addEventListener('customMoviesUpdated', handleCustomUpdate);
    return () => {
      cancelled = true;
      if (idleHandle !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleHandle);
      }
      if (timerHandle !== null) clearTimeout(timerHandle);
      window.removeEventListener('customMoviesUpdated', handleCustomUpdate);
    };
  }, []);

  const handleWatchlistChange = () => {
    setWatchlistVersion((v) => v + 1);
  };

  const watchableModern = modernMovies.filter((m) => Boolean(m.tmdbId || m.imdbId || m.isCustom));
  const allMovies = [...watchableModern, ...archiveMovies];

  const trendingMovies = watchableModern.slice(0, 8);
  const newAndPopular = [...watchableModern.slice(6), ...watchableModern.slice(0, 4)];
  const actionAndSciFi = watchableModern.filter(
    (m) => m.genre === 'Action' || m.genre === 'Thriller' || m.genre === 'Aventure'
  );
  const customMovies = modernMovies.filter((m) => m.isCustom);

  const filteredMovies = allMovies.filter((movie) => {
    if (selectedGenre === 'Tous') return true;
    if (movie.genre && movie.genre.toLowerCase() === selectedGenre.toLowerCase()) return true;
    if (movie.genres && movie.genres.some((g) => g.toLowerCase() === selectedGenre.toLowerCase())) return true;
    return false;
  });

  return (
    <div className="min-h-screen bg-transparent pb-16">
      {/* 1. Hero plein écran style Netflix */}
      <HeroBanner movies={watchableModern} onOpenTrailer={onOpenTrailer} />

      {/* 2. Rangées espacées proprement sous le Hero */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 mt-6 sm:mt-10 relative z-20">
        {customMovies.length > 0 && (
          <div className="mb-6 p-3.5 rounded-lg bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="w-4 h-4 text-[#E49A1A]" />
              <p className="text-xs sm:text-sm font-semibold text-white">
                {customMovies.length} film{customMovies.length > 1 ? 's' : ''} ajouté{customMovies.length > 1 ? 's' : ''} manuellement dans votre catalogue.
              </p>
            </div>
            <Link
              to="/ajouter"
              className="px-3 py-1 rounded text-xs font-bold bg-[#D40B01] text-white hover:bg-[#b00901]"
            >
              + Ajouter
            </Link>
          </div>
        )}

        {/* Rangée 1 : Tendances Actuelles */}
        <MovieRow
          title="Tendances Actuelles"
          movies={trendingMovies}
          onOpenTrailer={onOpenTrailer}
          onWatchlistChange={handleWatchlistChange}
        />

        {/* Rangée 2 : Nouveautés & Populaires */}
        <MovieRow
          title="Nouveautés & Populaires"
          movies={newAndPopular}
          onOpenTrailer={onOpenTrailer}
          onWatchlistChange={handleWatchlistChange}
        />

        {/* Rangée 3 : Parce que vous aimez l'Action */}
        <MovieRow
          title="Parce que vous avez regardé Rampage"
          movies={actionAndSciFi}
          onOpenTrailer={onOpenTrailer}
          onWatchlistChange={handleWatchlistChange}
        />

        {/* Rangée 4 : Classiques Domaine Public (Internet Archive) */}
        {archiveMovies.length > 0 && (
          <MovieRow
            title="Classiques du Cinéma (Gratuits)"
            movies={archiveMovies}
            onOpenTrailer={onOpenTrailer}
            onWatchlistChange={handleWatchlistChange}
          />
        )}

        {/* Grille Explorer par Genre */}
        <section className="mt-12 pt-8 border-t border-black/10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#18181B]">Explorer par Genre</h2>
              <p className="text-xs text-neutral-600 mt-0.5">
                {filteredMovies.length} titre{filteredMovies.length > 1 ? 's' : ''} disponible{filteredMovies.length > 1 ? 's' : ''}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="max-w-xl overflow-x-auto">
                <GenreBar selectedGenre={selectedGenre} onSelectGenre={setSelectedGenre} />
              </div>
              <Link
                to="/recherche"
                className="hidden lg:inline-flex items-center gap-1 text-xs font-bold text-[#D40B01] hover:text-black whitespace-nowrap"
              >
                <span>Tout voir</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="aspect-[4/5] rounded-md bg-[#140C0F] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
              {filteredMovies.slice(0, 15).map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  onOpenTrailer={onOpenTrailer}
                  onWatchlistChange={handleWatchlistChange}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
