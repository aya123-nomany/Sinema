import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Film, Trash2, ArrowRight, Play, Sparkles } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import { storageService } from '../services/storage';

export default function WatchlistPage({ onOpenTrailer }) {
  const [watchlist, setWatchlist] = useState([]);

  const refreshWatchlist = () => {
    setWatchlist(storageService.getWatchlist());
  };

  useEffect(() => {
    refreshWatchlist();
  }, []);

  const handleClearAll = () => {
    if (window.confirm('Voulez-vous vraiment vider votre liste de favoris ?')) {
      storageService.set('watchlist', []);
      refreshWatchlist();
      window.dispatchEvent(new Event('watchlistUpdated'));
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0608] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-[#AA514A]/25">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-[#59090D]/50 text-[#FBD58A] border border-[#AA514A]/30">
              <Bookmark className="w-6 h-6 text-[#E49A1A]" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white font-['Cinzel']">
                Ma Liste de Films
              </h1>
              <p className="text-xs text-[#B89DA8] mt-0.5">
                {watchlist.length} film{watchlist.length > 1 ? 's' : ''} sauvegardé{watchlist.length > 1 ? 's' : ''} dans votre collection personnelle
              </p>
            </div>
          </div>

          {watchlist.length > 0 && (
            <button
              onClick={handleClearAll}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-red-400 bg-red-950/30 border border-red-500/20 hover:bg-red-900/40 transition-colors self-start sm:self-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Vider la liste</span>
            </button>
          )}
        </div>

        {/* Contenu */}
        {watchlist.length === 0 ? (
          <div className="text-center py-24 px-4 rounded-3xl bg-[#140C0F] border border-[#AA514A]/20 max-w-lg mx-auto">
            <Bookmark className="w-16 h-16 text-[#AA514A] mx-auto mb-4 opacity-40" />
            <h2 className="text-xl font-bold text-white">Votre liste est encore vide</h2>
            <p className="text-xs text-[#B89DA8] mt-2 mb-6 leading-relaxed">
              Explorez le catalogue ou utilisez la recherche pour ajouter des films à votre liste de visionnage.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider bg-[#D40B01] hover:bg-[#b00901] text-white transition-all shadow-lg shadow-[#D40B01]/30"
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
