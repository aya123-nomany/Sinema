import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Plus, Trash2, ArrowRight } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import { storageService } from '../services/storage';
import { useSlateTheme } from '../hooks/useSlateTheme';

export default function WatchlistPage({ onOpenTrailer }) {
  useSlateTheme();
  const [watchlist, setWatchlist] = useState([]);

  const refreshWatchlist = () => {
    setWatchlist(storageService.getWatchlist());
  };

  useEffect(() => {
    refreshWatchlist();
    window.addEventListener('watchlistUpdated', refreshWatchlist);
    return () => window.removeEventListener('watchlistUpdated', refreshWatchlist);
  }, []);

  const handleClearAll = () => {
    if (window.confirm('Voulez-vous vraiment vider votre liste de favoris ?')) {
      storageService.set('watchlist', []);
      refreshWatchlist();
      window.dispatchEvent(new Event('watchlistUpdated'));
    }
  };

  return (
    <div className="min-h-screen relative bg-transparent pt-36 sm:pt-40 pb-20">
      <div className="fixed inset-0 z-0 pointer-events-none slate-cinema-bg" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {watchlist.length > 0 && (
          <div className="flex justify-end mb-6">
            <button
              onClick={handleClearAll}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-red-400 bg-[#140C0F]/90 border border-red-500/30 hover:bg-[#D40B01] hover:text-white transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Vider la liste</span>
            </button>
          </div>
        )}

        {/* Contenu */}
        {watchlist.length === 0 ? (
          <div className="text-center py-20 sm:py-24 px-4 flex flex-col items-center justify-center gap-7">
            <Link
              to="/recherche"
              title="Ajouter des films à ma liste"
              className="relative inline-flex items-center justify-center group"
            >
              <Bookmark className="w-28 h-28 text-[#D40B01] transition-all duration-300 group-hover:scale-105" />
              <Plus className="w-10 h-10 text-[#D40B01] stroke-[2.5] absolute top-7 transition-transform duration-300 group-hover:scale-110" />
            </Link>

            <Link
              to="/"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#D40B01] hover:bg-[#b00901] text-white transition-all shadow-lg shadow-[#D40B01]/35 hover:scale-105"
            >
              <span>Découvrir des films</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
            {watchlist.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onOpenTrailer={onOpenTrailer}
                onWatchlistChange={refreshWatchlist}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
