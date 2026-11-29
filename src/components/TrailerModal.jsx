import React, { useEffect } from 'react';
import { X, Film, Volume2, Star } from 'lucide-react';

export default function TrailerModal({ movie, onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);

  if (!movie) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-4xl bg-[#140C0F] border border-[#AA514A]/40 rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(212,11,1,0.4)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Barre d'en-tête du lecteur */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#1F1216] border-b border-[#AA514A]/25">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#D40B01]/20 text-[#D40B01]">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white leading-tight">
                {movie.title}
              </h3>
              <p className="text-xs text-[#FBD58A]">
                Bande-annonce officielle {movie.release_date ? `(${movie.release_date.split('-')[0]})` : ''}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-[#B89DA8] hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Fermer la bande-annonce"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lecteur Vidéo Responsive 16:9 */}
        <div className="relative aspect-video w-full bg-black">
          {movie.trailer_url ? (
            <iframe
              src={`${movie.trailer_url}?autoplay=1&rel=0&modestbranding=1`}
              title={`Bande-annonce de ${movie.title}`}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 bg-gradient-to-b from-[#140C0F] to-black">
              <Film className="w-16 h-16 text-[#AA514A] mb-4 animate-pulse" />
              <p className="text-lg font-semibold text-white">Bande-annonce en préparation</p>
              <p className="text-xs text-[#B89DA8] max-w-md mt-1">
                La bande-annonce officielle pour "{movie.title}" sera bientôt disponible dans le catalogue SINEMA.
              </p>
            </div>
          )}
        </div>

        {/* Détails rapides sous la vidéo */}
        <div className="p-6 bg-gradient-to-b from-[#1F1216] to-[#0A0608] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#E49A1A] text-black">
                ★ {typeof movie.vote_average === 'number' ? movie.vote_average.toFixed(1) : movie.vote_average}
              </span>
              <span className="text-xs text-[#B89DA8]">
                {movie.duration || '1h 55m'} • {movie.genre || 'Cinéma'}
              </span>
            </div>
            <p className="text-xs text-[#B89DA8] line-clamp-2 max-w-2xl">
              {movie.overview}
            </p>
          </div>

          <button
            onClick={onClose}
            className="self-end sm:self-center px-5 py-2 rounded-xl text-xs font-semibold bg-[#AA514A]/30 hover:bg-[#AA514A]/50 text-white transition-all border border-[#AA514A]/40"
          >
            Fermer le lecteur
          </button>
        </div>
      </div>
    </div>
  );
}
