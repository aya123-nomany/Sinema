import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, Plus, Check, Star, Info, ChevronRight, ChevronLeft } from 'lucide-react';
import { storageService } from '../services/storage';

export default function HeroBanner({ movies, onOpenTrailer }) {
  const featuredList = movies && movies.length > 0 
    ? movies.filter(m => m.featured || m.vote_average >= 7.0).slice(0, 4) 
    : [];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isInList, setIsInList] = useState(false);

  const currentMovie = featuredList[currentIndex] || movies[0];

  useEffect(() => {
    if (!currentMovie) return;
    setIsInList(storageService.isInWatchlist(currentMovie.id));
  }, [currentMovie, currentIndex]);

  // Défilement automatique du carrousel de bannière
  useEffect(() => {
    if (featuredList.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredList.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [featuredList.length]);

  if (!currentMovie) return null;

  const handleToggleWatchlist = () => {
    const res = storageService.toggleWatchlist(currentMovie);
    setIsInList(res.isAdded);
    window.dispatchEvent(new Event('watchlistUpdated'));
  };

  const backdropImage = currentMovie.backdrop_path || currentMovie.poster_path;

  return (
    <div className="relative w-full min-h-[580px] lg:min-h-[720px] flex items-center overflow-hidden">
      
      {/* Fond d'image cinématographique avec transitions fluides */}
      <div className="absolute inset-0 z-0">
        <img 
          src={backdropImage} 
          alt={currentMovie.title}
          className="w-full h-full object-cover object-center filter brightness-[0.65] contrast-[1.1] transition-all duration-1000 transform scale-102"
        />
        
        {/* Dégradés cinématiques multicouches */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0608] via-[#0A0608]/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0608] via-[#0A0608]/75 to-transparent" />
        <div className="absolute inset-0 bg-radial-vignette opacity-80" />
      </div>

      {/* Contenu textuel de premier plan */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 w-full">
        <div className="max-w-2xl space-y-4 sm:space-y-6 animate-fadeIn">
          
          {/* Badge exclusif / Studio */}
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase bg-[#D40B01]/30 text-[#FBD58A] border border-[#D40B01]/50 backdrop-blur-md">
              En Vedette • {currentMovie.quality || '4K Ultra HD'}
            </span>
            <div className="flex items-center gap-1.5 text-xs text-[#FBD58A] font-semibold bg-black/60 px-2.5 py-1 rounded-full border border-white/10 backdrop-blur-md">
              <Star className="w-3.5 h-3.5 text-[#E49A1A] fill-[#E49A1A]" />
              <span>{typeof currentMovie.vote_average === 'number' ? currentMovie.vote_average.toFixed(1) : currentMovie.vote_average}</span>
              <span className="text-[#866379] font-normal">| {currentMovie.genre || 'Action'}</span>
            </div>
          </div>

          {/* Titre monumental du film */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)] font-['Cinzel'] leading-none">
            {currentMovie.title}
          </h1>

          {/* Slogan ou accroche */}
          {currentMovie.tagline && (
            <p className="text-sm sm:text-base font-medium tracking-wide uppercase text-[#E49A1A] italic">
              « {currentMovie.tagline} »
            </p>
          )}

          {/* Synopsis */}
          <p className="text-sm sm:text-base text-[#D4CDD1] line-clamp-3 leading-relaxed max-w-xl drop-shadow-md">
            {currentMovie.overview}
          </p>

          {/* Boutons d'action (Regarder Bande-Annonce, Ajouter Liste, Infos) */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
            <button
              onClick={() => onOpenTrailer(currentMovie)}
              className="flex items-center gap-2.5 px-6 sm:px-8 py-3.5 rounded-full font-bold text-sm uppercase tracking-wider text-white bg-[#D40B01] hover:bg-[#ff1b0f] transition-all duration-300 shadow-xl shadow-[#D40B01]/50 hover:scale-105 active:scale-95"
            >
              <Play className="w-4 h-4 fill-current text-white" />
              <span>Bande-annonce</span>
            </button>

            <button
              onClick={handleToggleWatchlist}
              className={`flex items-center gap-2 px-5 sm:px-6 py-3.5 rounded-full font-semibold text-sm transition-all duration-300 ${
                isInList
                  ? 'bg-[#E49A1A] text-black border border-[#E49A1A] hover:bg-[#d48e14]'
                  : 'glass-panel text-white hover:bg-white/10 hover:border-[#D40B01]'
              }`}
            >
              {isInList ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Dans ma liste</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 text-[#FBD58A]" />
                  <span>Ajouter à ma liste</span>
                </>
              )}
            </button>

            <Link
              to={`/film/${currentMovie.id}`}
              className="flex items-center gap-2 px-5 py-3.5 rounded-full font-semibold text-sm glass-panel text-[#B89DA8] hover:text-white hover:border-white/40 transition-all"
            >
              <Info className="w-4 h-4" />
              <span>Détails</span>
            </Link>
          </div>

        </div>
      </div>

      {/* Navigation et indicateurs du carrousel */}
      {featuredList.length > 1 && (
        <div className="absolute bottom-8 right-6 sm:right-12 z-20 flex items-center gap-3">
          <div className="flex items-center gap-1.5 mr-3">
            {featuredList.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentIndex ? 'w-8 bg-[#D40B01]' : 'w-2 bg-white/30 hover:bg-white/60'
                }`}
                aria-label={`Aller au film vedette ${idx + 1}`}
              />
            ))}
          </div>

          <button
            onClick={() => setCurrentIndex((prev) => (prev - 1 + featuredList.length) % featuredList.length)}
            className="p-2.5 rounded-full glass-panel hover:bg-[#D40B01] text-white transition-colors"
            aria-label="Film précédent"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setCurrentIndex((prev) => (prev + 1) % featuredList.length)}
            className="p-2.5 rounded-full glass-panel hover:bg-[#D40B01] text-white transition-colors"
            aria-label="Film suivant"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Masque bas dégradé doux pour fusionner avec la rangée suivante */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#0A0608] to-transparent pointer-events-none" />
    </div>
  );
}
