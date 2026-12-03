import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, Info, Clapperboard, ChevronRight, ChevronLeft } from 'lucide-react';
import MovieTitleLogo from './MovieTitleLogo';

export default function HeroBanner({ movies, onOpenTrailer, onActiveMovieChange }) {
  const featuredList = movies && movies.length > 0
    ? movies
      .filter((m) => m.featured || m.id === 108 || m.id === 110 || m.id === 111 || m.vote_average >= 7.0)
      .sort((a, b) => (a.id === 107 ? -1 : b.id === 107 ? 1 : 0))
      .slice(0, 6)
    : [];

  const [currentIndex, setCurrentIndex] = useState(0);
  const currentMovie = featuredList[currentIndex] || movies[0];

  useEffect(() => {
    if (currentMovie && onActiveMovieChange) {
      onActiveMovieChange(currentMovie);
    }
  }, [currentMovie, onActiveMovieChange]);

  useEffect(() => {
    if (featuredList.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredList.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [featuredList.length]);

  if (!currentMovie) return null;

  const backdropImage = currentMovie.backdrop_path || currentMovie.poster_path;
  const releaseYear = currentMovie.release_date ? currentMovie.release_date.split('-')[0] : '2024';

  return (
      <section className="relative z-10 w-full min-h-[460px] sm:min-h-[520px] lg:min-h-[570px] flex items-end overflow-x-clip bg-transparent">
      {/* Image de fond étendue vers le bas avec fondu transparent progressif (sans coupure nette) */}
      <div
        className="absolute inset-x-0 top-0 -bottom-28 sm:-bottom-36 z-0 pointer-events-none"
        style={{
          WebkitMaskImage: 'linear-gradient(to bottom, black 62%, transparent 100%)',
          maskImage: 'linear-gradient(to bottom, black 62%, transparent 100%)'
        }}
      >
        <img
          key={currentMovie.id}
          src={backdropImage}
          srcSet={
            backdropImage === '/backdrops/jurassic-world-fallen-kingdom.webp'
              ? '/backdrops/jurassic-world-fallen-kingdom-sm.webp 640w, /backdrops/jurassic-world-fallen-kingdom.webp 1280w'
              : undefined
          }
          sizes={backdropImage === '/backdrops/jurassic-world-fallen-kingdom.webp' ? '100vw' : undefined}
          alt={currentMovie.title}
          width={1280}
          height={720}
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover object-[50%_20%] filter brightness-[0.88] contrast-[1.05] transition-opacity duration-700"
        />

        {/* Dégradé neutre translucide sans coloration artificielle */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent" />
      </div>

      {/* Bloc éditorial gauche */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-8 pt-32 sm:pt-36 pb-6 sm:pb-8 w-full">
        <div className="max-w-xl space-y-4 animate-fadeIn">
          {/* Titre monumental fidèle à l'affiche de chaque film */}
          <MovieTitleLogo key={`title-${currentMovie.id}`} movie={currentMovie} size="hero" />

          {/* Ligne de métadonnées épurée style Netflix */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-medium text-white/90 pt-3">
            <span className="font-bold text-[#E49A1A]">Nouveau</span>
            <span>{releaseYear}</span>
            <span className="px-1.5 py-0.5 border border-white/40 rounded text-[11px] leading-none">
              {currentMovie.age_rating || '12+'}
            </span>
            <span>{currentMovie.duration || '1h 55m'}</span>
            <span className="px-1.5 py-0.5 border border-white/40 rounded text-[10px] leading-none uppercase tracking-wider">
              {currentMovie.quality || 'HD'}
            </span>
          </div>

          {/* Synopsis concis */}
          <p className="text-xs sm:text-sm md:text-base text-white/85 line-clamp-3 leading-relaxed max-w-lg drop-shadow">
            {currentMovie.overview}
          </p>

          {/* Boutons rectangulaires nets style Netflix */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => onOpenTrailer(currentMovie, 'movie')}
              className="flex items-center gap-2 px-6 sm:px-7 py-2.5 sm:py-3 rounded-md font-bold text-sm text-[#0A0608] bg-white hover:bg-[#FBD58A] transition-colors shadow-lg"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Regarder</span>
            </button>

            <Link
              to={`/film/${currentMovie.id}`}
              className="flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-md font-semibold text-sm text-white bg-[#866379]/45 hover:bg-[#AA514A]/60 backdrop-blur-md transition-colors"
            >
              <Info className="w-4 h-4" />
              <span>Plus d&apos;infos</span>
            </Link>

            <button
              onClick={() => onOpenTrailer(currentMovie, 'trailer')}
              className="flex items-center gap-2 px-4 py-2.5 sm:py-3 rounded-md font-semibold text-sm text-[#FBD58A] bg-[#59090D]/70 hover:bg-[#D40B01] hover:text-white border border-[#AA514A]/40 transition-colors"
            >
              <Clapperboard className="w-4 h-4" />
              <span>Annonce</span>
            </button>
          </div>
        </div>
      </div>

      {/* Contrôles carrousel + Badge classification bas droite */}
      <div className="absolute bottom-6 sm:bottom-8 right-4 sm:right-8 z-20 flex items-center gap-3 whitespace-nowrap">
        {featuredList.length > 1 && (
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              onClick={() => setCurrentIndex((prev) => (prev - 1 + featuredList.length) % featuredList.length)}
              className="p-1.5 rounded-full bg-black/50 hover:bg-[#D40B01] text-white transition-colors"
              aria-label="Film précédent"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentIndex((prev) => (prev + 1) % featuredList.length)}
              className="p-1.5 rounded-full bg-black/50 hover:bg-[#D40B01] text-white transition-colors"
              aria-label="Film suivant"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="px-3 py-1 bg-black/65 backdrop-blur-sm border-l-2 border-[#D40B01] text-xs font-bold text-white/90">
          {currentMovie.age_rating || '12+'}
        </div>
      </div>
    </section>
  );
}
