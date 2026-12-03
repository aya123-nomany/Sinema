import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from './MovieCard';

export default function MovieRow({
  title,
  subtitle,
  movies,
  onOpenTrailer,
  onWatchlistChange,
  lightText = false
}) {
  const rowRef = useRef(null);

  const handleScroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount = clientWidth * 0.8;
      rowRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  if (!movies || movies.length === 0) return null;

  return (
    <section className="my-7 sm:my-10 group/row relative">
      {/* En-tête épuré */}
      <div className="mb-3 sm:mb-4">
        <h2 className={`text-lg sm:text-xl font-bold tracking-tight ${lightText ? 'text-white' : 'text-[#18181B]'}`}>
          {title}
        </h2>
        {subtitle && (
          <p className={`text-xs mt-0.5 ${lightText ? 'text-[#B8C4C8]' : 'text-neutral-600'}`}>{subtitle}</p>
        )}
      </div>

      {/* Conteneur relatif avec flèches gauche/droite sur les côtés */}
      <div className="relative">
        <button
          type="button"
          onClick={() => handleScroll('left')}
          aria-label="Faire défiler vers la gauche"
          className="flex items-center justify-center absolute -left-2 sm:-left-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/65 hover:bg-[#D40B01] backdrop-blur-md border border-white/20 text-white shadow-xl transition-all duration-200 hover:scale-110"
        >
          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        <div
          ref={rowRef}
          className="flex gap-3 sm:gap-3.5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory py-1"
        >
          {movies.map((movie) => (
            <div
              key={movie.id}
              className="w-[155px] sm:w-[190px] md:w-[220px] lg:w-[245px] flex-shrink-0 snap-start"
            >
              <MovieCard
                movie={movie}
                onOpenTrailer={onOpenTrailer}
                onWatchlistChange={onWatchlistChange}
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => handleScroll('right')}
          aria-label="Faire défiler vers la droite"
          className="flex items-center justify-center absolute -right-2 sm:-right-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/65 hover:bg-[#D40B01] backdrop-blur-md border border-white/20 text-white shadow-xl transition-all duration-200 hover:scale-110"
        >
          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
      </div>
    </section>
  );
}
