import React from 'react';
import { GENRES } from '../data/moviesData';

export default function GenreBar({ selectedGenre, onSelectGenre }) {
  return (
    <div className="w-full overflow-x-auto no-scrollbar py-2">
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-max pb-1">
        {GENRES.map((genre) => {
          const isSelected = selectedGenre === genre;
          return (
            <button
              key={genre}
              onClick={() => onSelectGenre(genre)}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 ${
                isSelected
                  ? 'bg-[#D40B01] text-white shadow-lg shadow-[#D40B01]/40 scale-105'
                  : 'bg-[#180E12] text-[#B89DA8] border border-[#AA514A]/25 hover:text-white hover:border-[#AA514A]/60 hover:bg-[#25151C]'
              }`}
            >
              {genre}
            </button>
          );
        })}
      </div>
    </div>
  );
}
