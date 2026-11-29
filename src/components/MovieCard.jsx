import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Play, Bookmark, Sparkles, Check } from 'lucide-react';
import { storageService } from '../services/storage';

export default function MovieCard({ movie, onOpenTrailer, onWatchlistChange }) {
  const [isBookmarked, setIsBookmarked] = useState(() => storageService.isInWatchlist(movie.id));
  const [imgError, setImgError] = useState(false);

  const handleToggleWatchlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const result = storageService.toggleWatchlist(movie);
    setIsBookmarked(result.isAdded);
    if (onWatchlistChange) onWatchlistChange();
    // Dispatch event pour que la navbar se mette à jour
    window.dispatchEvent(new Event('watchlistUpdated'));
  };

  const handleTrailerClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onOpenTrailer) onOpenTrailer(movie);
  };

  const releaseYear = movie.release_date ? movie.release_date.split('-')[0] : '2024';
  const posterUrl = imgError || !movie.poster_path 
    ? 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80' 
    : movie.poster_path;

  return (
    <div className="group relative rounded-2xl overflow-hidden glass-card transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_12px_28px_rgba(212,11,1,0.35)] flex flex-col h-full">
      {/* Affiche du film avec zoom fluide */}
      <Link to={`/film/${movie.id}`} className="relative block aspect-[2/3] w-full overflow-hidden bg-[#140C0F]">
        <img 
          src={posterUrl} 
          alt={movie.title}
          onError={() => setImgError(true)}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
        />

        {/* Dégradé d'assombrissement subtil */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0608] via-transparent to-black/30 opacity-70 group-hover:opacity-40 transition-opacity" />

        {/* Badges en haut */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none z-10">
          {/* Badge Film Ajouté par l'utilisateur */}
          {movie.isCustom ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#D40B01] text-white shadow-md flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 text-[#FBD58A]" />
              Personnalisé
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wider bg-[#59090D]/80 backdrop-blur-md text-[#FBD58A] border border-[#AA514A]/30">
              {movie.quality || 'HD'}
            </span>
          )}

          {/* Note IMDb / TMDb */}
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-black/75 backdrop-blur-md text-[#FBD58A] border border-white/10">
            <Star className="w-3 h-3 text-[#E49A1A] fill-[#E49A1A]" />
            <span>{typeof movie.vote_average === 'number' ? movie.vote_average.toFixed(1) : movie.vote_average}</span>
          </div>
        </div>

        {/* Overlay d'action rapide au survol */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none group-hover:pointer-events-auto p-4">
          <button
            onClick={handleTrailerClick}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#D40B01] hover:bg-[#ff1f14] text-white text-xs font-semibold uppercase tracking-wider shadow-lg shadow-[#D40B01]/50 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Bande-annonce</span>
          </button>

          <button
            onClick={handleToggleWatchlist}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all transform translate-y-2 group-hover:translate-y-0 duration-300 delay-75 ${
              isBookmarked 
                ? 'bg-[#E49A1A] border-[#E49A1A] text-black font-semibold' 
                : 'glass-panel text-white hover:border-[#D40B01] hover:bg-white/10'
            }`}
          >
            {isBookmarked ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Dans ma liste</span>
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5 text-[#FBD58A]" />
                <span>+ Ma liste</span>
              </>
            )}
          </button>
        </div>
      </Link>

      {/* Informations textuelles */}
      <div className="p-3.5 flex flex-col justify-between flex-grow bg-gradient-to-b from-[#140C0F] to-[#0D080A]">
        <div>
          <div className="flex items-center justify-between text-[11px] text-[#A58E97] mb-1">
            <span>{releaseYear}</span>
            <span className="text-[#FBD58A] font-medium">{movie.genre || (movie.genres && movie.genres[0]) || 'Cinéma'}</span>
          </div>

          <Link to={`/film/${movie.id}`}>
            <h3 
              title={movie.title}
              className="text-sm font-bold text-white group-hover:text-[#FBD58A] transition-colors line-clamp-1"
            >
              {movie.title}
            </h3>
          </Link>
        </div>

        {movie.overview && (
          <p className="mt-1 text-xs text-[#866379] line-clamp-2 leading-relaxed">
            {movie.overview}
          </p>
        )}
      </div>
    </div>
  );
}
