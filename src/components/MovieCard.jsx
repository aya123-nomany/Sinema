import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play, Plus, Check, Clapperboard, Pencil, Trash2 } from 'lucide-react';
import { storageService } from '../services/storage';
import { isLocalVideoUrl, isDirectVideoUrl } from '../services/mediaStorage';
import { getTitleStyle } from '../utils/titleStyles';

export default function MovieCard({ movie, onOpenTrailer, onWatchlistChange }) {
  const navigate = useNavigate();
  const [isBookmarked, setIsBookmarked] = useState(() => storageService.isInWatchlist(movie.id));
  const [imgError, setImgError] = useState(false);

  const handleToggleWatchlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const result = storageService.toggleWatchlist(movie);
    setIsBookmarked(result.isAdded);
    if (onWatchlistChange) onWatchlistChange();
    window.dispatchEvent(new Event('watchlistUpdated'));
  };

  const handlePlayClick = (e, mode) => {
    e.preventDefault();
    e.stopPropagation();
    if (onOpenTrailer) onOpenTrailer(movie, mode);
  };

  const handleEditCustom = (e) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/ajouter?edit=${movie.id}`);
  };

  const handleDeleteCustom = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer "${movie.title}" ?`)) {
      storageService.deleteCustomMovie(movie.id);
      if (onWatchlistChange) onWatchlistChange();
    }
  };

  const hasLocalVideo = Boolean(
    movie.isLocalVideo || isLocalVideoUrl(movie.trailer_url) || isDirectVideoUrl(movie.trailer_url)
  );
  const isWatchable = Boolean(movie.isArchive || movie.tmdbId || movie.imdbId || hasLocalVideo);
  const hasSeparateTrailer = Boolean(movie.isArchive || movie.tmdbId || movie.imdbId);
  const releaseYear = movie.release_date ? movie.release_date.split('-')[0] : '2024';
  const titleStyle = getTitleStyle(movie);
  const posterUrl = imgError || !movie.poster_path
    ? 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80'
    : movie.poster_path;

  return (
    <div className="group relative rounded-md overflow-hidden bg-white/[0.04] backdrop-blur-sm border border-[#AA514A]/20 transition-all duration-300 hover:scale-[1.04] hover:z-20 hover:shadow-[0_14px_32px_rgba(89,9,13,0.6)]">
      <Link to={`/film/${movie.id}`} className="relative block aspect-[3/4] sm:aspect-[4/5] w-full overflow-hidden">
        <img
          src={posterUrl}
          alt={movie.title}
          width={260}
          height={388}
          onError={() => setImgError(true)}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Monogramme S rouge style Netflix en haut à gauche */}
        <span className="absolute top-2 left-2.5 z-10 font-black text-base leading-none text-[#D40B01] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] pointer-events-none">
          S
        </span>

        {/* Badge discret en haut à droite */}
        {movie.isCustom ? (
          <span className="absolute top-2 right-2 z-10 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-[#D40B01] text-white pointer-events-none">
            Perso
          </span>
        ) : (
          <span className="absolute top-2 right-2 z-10 px-1.5 py-0.5 rounded text-[10px] font-bold bg-black/70 text-[#FBD58A] pointer-events-none">
            ★ {typeof movie.vote_average === 'number' ? movie.vote_average.toFixed(1) : movie.vote_average}
          </span>
        )}

        {/* Dégradé inférieur permanent pour lisibilité */}
        <div
          className={`absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/95 via-black/50 to-transparent pointer-events-none transition-opacity duration-300 ${
            movie.isArchive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        />

        {/* Titre discret sur les vignettes d'archives ou au survol */}
        <div
          className={`absolute inset-x-0 bottom-0 p-3 z-10 transition-all duration-300 ${
            movie.isArchive
              ? 'opacity-100 group-hover:opacity-0'
              : 'opacity-0'
          }`}
        >
          <p
            style={{
              fontFamily: titleStyle.fontFamily,
              fontStyle: titleStyle.fontStyle || 'normal',
              textShadow: titleStyle.textShadow
            }}
            className={`text-sm sm:text-base font-bold tracking-wide line-clamp-2 drop-shadow ${titleStyle.colorClass}`}
          >
            {movie.title}
          </p>
        </div>

        {/* Overlay d'action rapide au survol */}
        <div className="absolute inset-0 flex flex-col justify-end p-3 bg-gradient-to-t from-[#240E15]/95 via-[#59090D]/65 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-250 z-20">
          <h3
            style={{
              fontFamily: titleStyle.fontFamily,
              fontStyle: titleStyle.fontStyle || 'normal'
            }}
            className="text-sm sm:text-base font-bold text-white line-clamp-1 mb-0.5"
          >
            {movie.title}
          </h3>
          <p className="text-[11px] text-[#FBD58A] mb-2.5">
            {releaseYear} • {movie.genre || 'Cinéma'}
          </p>

          <div className="flex items-center gap-1.5">
            {isWatchable ? (
              <button
                onClick={(e) => handlePlayClick(e, 'movie')}
                title="Regarder le film"
                className="flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded bg-white hover:bg-[#FBD58A] text-[#0A0608] text-[11px] font-bold transition-colors"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Regarder</span>
              </button>
            ) : (
              <button
                onClick={(e) => handlePlayClick(e, 'trailer')}
                title="Voir la bande-annonce"
                className="flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded bg-[#D40B01] hover:bg-[#ff1b0f] text-white text-[11px] font-bold transition-colors"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Annonce</span>
              </button>
            )}

            {hasSeparateTrailer && (
              <button
                onClick={(e) => handlePlayClick(e, 'trailer')}
                title="Voir la bande-annonce"
                className="p-1.5 rounded bg-[#59090D]/90 hover:bg-[#D40B01] text-[#FBD58A] border border-[#AA514A]/40 transition-colors"
                aria-label="Bande-annonce"
              >
                <Clapperboard className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              onClick={handleToggleWatchlist}
              title={isBookmarked ? 'Retirer de Ma Liste' : 'Ajouter à Ma Liste'}
              className={`p-1.5 rounded border transition-colors ${
                isBookmarked
                  ? 'bg-[#E49A1A] border-[#E49A1A] text-black'
                  : 'bg-black/60 border-white/30 text-white hover:border-[#FBD58A]'
              }`}
              aria-label="Ma Liste"
            >
              {isBookmarked ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            </button>

            {movie.isCustom && (
              <>
                <button
                  onClick={handleEditCustom}
                  title="Modifier ce film"
                  className="p-1.5 rounded border bg-black/60 border-[#FBD58A]/40 text-[#FBD58A] hover:bg-[#E49A1A] hover:text-black transition-colors"
                  aria-label="Modifier"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleDeleteCustom}
                  title="Supprimer ce film"
                  className="p-1.5 rounded border bg-red-950/70 border-red-500/40 text-red-300 hover:bg-[#D40B01] hover:text-white transition-colors"
                  aria-label="Supprimer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}
