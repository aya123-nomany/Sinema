import React, { useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Bookmark, Star, Sparkles, Check } from 'lucide-react';
import { storageService } from '../services/storage';

export default function FeaturedPlayerBanner({ movie, onOpenTrailer }) {
  if (!movie) return null;

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(38); // Simulation de barre de progression
  const [isSaved, setIsSaved] = useState(() => storageService.isInWatchlist(movie.id));

  const handleToggleWatchlist = () => {
    const res = storageService.toggleWatchlist(movie);
    setIsSaved(res.isAdded);
    window.dispatchEvent(new Event('watchlistUpdated'));
  };

  const handlePlayToggle = () => {
    setIsPlaying(!isPlaying);
    if (!isPlaying && onOpenTrailer) {
      onOpenTrailer(movie);
    }
  };

  return (
    <section className="my-12 sm:my-16">
      <div className="relative rounded-3xl overflow-hidden glass-card border border-[#AA514A]/30 shadow-[0_20px_50px_rgba(89,9,13,0.5)]">
        
        {/* Arrière-plan du lecteur */}
        <div className="relative aspect-[21/9] min-h-[340px] sm:min-h-[460px] w-full bg-[#0A0608] overflow-hidden">
          <img 
            src={movie.backdrop_path || movie.poster_path} 
            alt={movie.title}
            className="w-full h-full object-cover filter brightness-[0.75] contrast-[1.05]"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0608] via-black/40 to-black/20" />

          {/* En-tête du lecteur intégré */}
          <div className="absolute top-4 sm:top-6 left-4 sm:left-8 right-4 sm:right-8 flex items-center justify-between z-10">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FBD58A] mb-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D40B01] animate-ping" />
                <span>En cours de projection cinématique</span>
              </div>
              <h3 className="text-xl sm:text-3xl font-extrabold text-white font-['Cinzel'] drop-shadow-md">
                {movie.title} {movie.release_date ? `(${movie.release_date.split('-')[0]})` : ''}
              </h3>
            </div>

            <button
              onClick={handleToggleWatchlist}
              className={`p-3 rounded-full backdrop-blur-md transition-all ${
                isSaved 
                  ? 'bg-[#E49A1A] text-black shadow-lg shadow-[#E49A1A]/30' 
                  : 'bg-black/50 text-white hover:bg-[#D40B01]'
              }`}
              title="Ajouter aux favoris"
            >
              {isSaved ? <Check className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
            </button>
          </div>

          {/* Bouton Play géant central */}
          <div className="absolute inset-0 flex items-center justify-center">
            <button
              onClick={handlePlayToggle}
              className="p-5 sm:p-6 rounded-full bg-[#D40B01]/90 hover:bg-[#D40B01] text-white hover:scale-110 transition-all duration-300 shadow-[0_0_35px_rgba(212,11,1,0.6)] group"
              aria-label="Lire la bande-annonce"
            >
              <Play className="w-8 h-8 sm:w-10 sm:h-10 fill-current translate-x-0.5 group-hover:scale-105 transition-transform" />
            </button>
          </div>

          {/* Barre de commandes du lecteur (exactement comme dans la maquette) */}
          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 bg-gradient-to-t from-[#0A0608] to-transparent z-10 space-y-3">
            {/* Ligne de progression */}
            <div className="w-full flex items-center gap-3">
              <span className="text-[11px] font-mono text-[#FBD58A]">24:16</span>
              <div 
                className="relative flex-grow h-1.5 sm:h-2 bg-white/20 rounded-full cursor-pointer overflow-hidden group"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickX = e.clientX - rect.left;
                  setProgress(Math.round((clickX / rect.width) * 100));
                }}
              >
                <div 
                  className="h-full bg-gradient-to-r from-[#D40B01] to-[#E49A1A] rounded-full relative" 
                  style={{ width: `${progress}%` }}
                >
                  <span className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md scale-0 group-hover:scale-100 transition-transform" />
                </div>
              </div>
              <span className="text-[11px] font-mono text-[#A58E97]">02:08:00</span>
            </div>

            {/* Boutons de contrôle */}
            <div className="flex items-center justify-between text-white/90">
              <div className="flex items-center gap-4">
                <button 
                  onClick={handlePlayToggle}
                  className="hover:text-[#FBD58A] transition-colors"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
                </button>
                <button 
                  onClick={() => setIsMuted(!isMuted)}
                  className="hover:text-[#FBD58A] transition-colors"
                >
                  {isMuted ? <VolumeX className="w-5 h-5 text-[#AA514A]" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <span className="text-xs text-[#B89DA8] hidden sm:inline">
                  Son spatial Dolby Atmos disponible
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#AA514A]/40 text-[#FBD58A] border border-[#AA514A]/40">
                  4K UHD
                </span>
                <button 
                  onClick={() => onOpenTrailer(movie)}
                  className="hover:text-[#FBD58A] transition-colors" 
                  title="Plein écran"
                >
                  <Maximize className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
