import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from './MovieCard';

export default function MovieRow({ 
  title, 
  subtitle, 
  icon: Icon, 
  movies, 
  onOpenTrailer, 
  onWatchlistChange 
}) {
  const rowRef = useRef(null);

  const handleScroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount = clientWidth * 0.75;
      rowRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  if (!movies || movies.length === 0) return null;

  return (
    <section className="my-8 sm:my-12">
      {/* En-tête de section */}
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="p-2 rounded-xl bg-[#59090D]/40 text-[#E49A1A] border border-[#AA514A]/30">
              <Icon className="w-5 h-5 text-[#E49A1A]" />
            </div>
          )}
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <span>{title}</span>
              <span className="w-2 h-2 rounded-full bg-[#D40B01] inline-block animate-pulse" />
            </h2>
            {subtitle && (
              <p className="text-xs text-[#B89DA8] mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>

        {/* Boutons de navigation gauche / droite */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleScroll('left')}
            className="p-2 sm:p-2.5 rounded-full bg-[#180E12] border border-[#AA514A]/30 text-[#B89DA8] hover:text-white hover:border-[#D40B01] hover:bg-[#D40B01]/20 transition-all active:scale-95"
            aria-label="Faire défiler vers la gauche"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleScroll('right')}
            className="p-2 sm:p-2.5 rounded-full bg-[#180E12] border border-[#AA514A]/30 text-[#B89DA8] hover:text-white hover:border-[#D40B01] hover:bg-[#D40B01]/20 transition-all active:scale-95"
            aria-label="Faire défiler vers la droite"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Rangée défilante */}
      <div 
        ref={rowRef}
        className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth snap-x snap-mandatory"
      >
        {movies.map((movie) => (
          <div 
            key={movie.id} 
            className="w-[180px] sm:w-[220px] md:w-[240px] flex-shrink-0 snap-start"
          >
            <MovieCard 
              movie={movie} 
              onOpenTrailer={onOpenTrailer}
              onWatchlistChange={onWatchlistChange}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
