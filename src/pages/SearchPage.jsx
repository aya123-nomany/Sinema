import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Film, Star, RotateCcw } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import MovieRow from '../components/MovieRow';
import { tmdbApi } from '../services/tmdbApi';
import { archiveApi } from '../services/archiveApi';
import { GENRES } from '../data/moviesData';
import { useSlateTheme } from '../hooks/useSlateTheme';

function FilterFunnelIcon({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 5h10l-4 5.5v6.5l-2-1.5V10.5L3 5z" />
      <path d="M16 6h5" />
      <path d="M16 11h5" />
      <path d="M16 16h5" />
    </svg>
  );
}

export default function SearchPage({ onOpenTrailer }) {
  useSlateTheme();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [allCatalog, setAllCatalog] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState('Tous');
  const [minRating, setMinRating] = useState(0);
  const [selectedSource, setSelectedSource] = useState('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [customVersion, setCustomVersion] = useState(0);

  const filterMenuRef = useRef(null);

  useEffect(() => {
    const onCustomChange = () => setCustomVersion((v) => v + 1);
    window.addEventListener('customMoviesUpdated', onCustomChange);
    return () => window.removeEventListener('customMoviesUpdated', onCustomChange);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (filterMenuRef.current && !filterMenuRef.current.contains(e.target)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    Promise.all([tmdbApi.getPopularMovies(), archiveApi.getPublicDomainMovies(12)]).then(
      ([modern, classics]) => {
        const combined = [...modern, ...classics];
        setAllCatalog(combined);
        if (!query.trim()) {
          setResults(combined);
        }
      }
    );
  }, [customVersion]);

  useEffect(() => {
    if (!query.trim()) {
      setResults(allCatalog);
      return;
    }

    setLoading(true);
    const timeoutId = setTimeout(async () => {
      try {
        const found = await tmdbApi.searchMovies(query);
        setResults(found);
      } catch (err) {
        console.error('Erreur de recherche:', err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query, allCatalog, customVersion]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const found = await tmdbApi.searchMovies(query);
      setResults(found);
    } finally {
      setLoading(false);
    }
  };

  const resetAllFilters = () => {
    setQuery('');
    setSelectedGenre('Tous');
    setMinRating(0);
    setSelectedSource('all');
  };

  const activeFilterCount =
    (selectedGenre !== 'Tous' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (selectedSource !== 'all' ? 1 : 0);

  const hasActiveSearchOrFilter = Boolean(query.trim()) || activeFilterCount > 0;

  const filteredResults = results.filter((m) => {
    const matchesGenre =
      selectedGenre === 'Tous' ||
      (m.genre && m.genre.toLowerCase() === selectedGenre.toLowerCase()) ||
      (m.genres && m.genres.some((g) => g.toLowerCase() === selectedGenre.toLowerCase()));

    const matchesRating = !minRating || Number(m.vote_average || 0) >= minRating;

    const matchesSource =
      selectedSource === 'all' ||
      (selectedSource === 'modern' && !m.isArchive && !m.isCustom) ||
      (selectedSource === 'archive' && m.isArchive) ||
      (selectedSource === 'custom' && m.isCustom);

    return matchesGenre && matchesRating && matchesSource;
  });

  const trendingMovies = allCatalog.filter((m) => m.trending || m.featured || !m.isArchive).slice(0, 10);
  const newReleasesMovies = allCatalog.filter((m) => !m.isArchive).slice(5, 16);
  const archiveClassics = allCatalog.filter((m) => m.isArchive).slice(0, 12);

  return (
    <div className="min-h-screen relative bg-transparent pt-32 sm:pt-36 pb-20">
      <div className="fixed inset-0 z-0 pointer-events-none slate-cinema-bg" />
      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-8 space-y-8">

        {/* Barre de recherche + Petite icône de filtre déroulant */}
        <div className="flex items-center gap-3 border-b border-white/20 focus-within:border-[#FBD58A] transition-colors pb-2">
          <form onSubmit={handleSubmit} className="flex-1 flex items-center min-w-0">
            <Search className="w-6 h-6 sm:w-7 sm:h-7 text-[#94A8B3] shrink-0 mr-4" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un film, un genre, un réalisateur..."
              className="w-full py-4 bg-transparent text-white placeholder:text-[#94A8B3] text-lg sm:text-2xl font-medium focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="p-2 rounded-full text-[#94A8B3] hover:text-white hover:bg-white/10 transition-colors shrink-0"
                title="Effacer la recherche"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </form>

          {/* Petit bouton filtre avec menu contextuel au clic */}
          <div className="relative shrink-0" ref={filterMenuRef}>
            <button
              type="button"
              onClick={() => setIsFilterOpen((prev) => !prev)}
              aria-label="Filtrer les films"
              title="Filtrer"
              className={`relative flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-xl border transition-all ${
                isFilterOpen || activeFilterCount > 0
                  ? 'bg-[#D40B01] border-[#D40B01] text-white shadow-md'
                  : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
              }`}
            >
              <FilterFunnelIcon className="w-5 h-5 sm:w-6 sm:h-6" />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D40B01] text-white text-[10px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Menu déroulant des filtres au clic */}
            {isFilterOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-[#18181B]/95 backdrop-blur-xl border border-white/15 p-5 shadow-2xl z-40 space-y-5 text-white animate-fadeIn">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#FBD58A]">
                    Filtrer les films
                  </span>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E49A1A] hover:underline"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Réinitialiser</span>
                    </button>
                  )}
                </div>

                {/* Catégorie */}
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">
                    Catégorie
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'all', label: 'Tous' },
                      { id: 'modern', label: 'Populaires' },
                      { id: 'archive', label: 'Classiques' },
                      { id: 'custom', label: 'Mes Ajouts' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedSource(opt.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all text-left ${
                          selectedSource === opt.id
                            ? 'bg-[#D40B01] text-white'
                            : 'bg-white/10 text-white/80 hover:bg-white/20'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Genres */}
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">
                    Genre
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {GENRES.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setSelectedGenre(g)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                          selectedGenre === g
                            ? 'bg-[#E49A1A] text-black font-bold'
                            : 'bg-white/10 text-white/80 hover:bg-white/20'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Note min */}
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-white/60 flex items-center gap-1">
                    <Star className="w-3 h-3 text-[#E49A1A] fill-[#E49A1A]" />
                    Note minimale
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[0, 6, 7, 8].map((score) => (
                      <button
                        key={score}
                        type="button"
                        onClick={() => setMinRating(score)}
                        className={`px-2 py-1.5 rounded-lg text-xs font-semibold text-center transition-all ${
                          minRating === score
                            ? 'bg-white text-black font-bold'
                            : 'bg-white/10 text-white/80 hover:bg-white/20'
                        }`}
                      >
                        {score === 0 ? 'Toutes' : `${score}+`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Pilules des filtres actifs */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {selectedSource !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#18181B] text-white font-semibold">
                <span>
                  {selectedSource === 'modern'
                    ? 'Populaires'
                    : selectedSource === 'archive'
                      ? 'Classiques'
                      : 'Mes Ajouts'}
                </span>
                <button type="button" onClick={() => setSelectedSource('all')}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {selectedGenre !== 'Tous' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D40B01] text-white font-semibold">
                <span>{selectedGenre}</span>
                <button type="button" onClick={() => setSelectedGenre('Tous')}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {minRating > 0 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E49A1A] text-black font-bold">
                <span>Note ★ {minRating}+</span>
                <button type="button" onClick={() => setMinRating(0)}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
          </div>
        )}

        {/* Contenu Principal pleine largeur */}
        {hasActiveSearchOrFilter ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between pb-2 border-b border-white/15">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Résultats</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#D40B01] text-white">
                  {filteredResults.length}
                </span>
              </h2>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className="aspect-[3/4] rounded-lg bg-white/10 animate-pulse" />
                ))}
              </div>
            ) : filteredResults.length === 0 ? (
              <div className="text-center py-16 px-4 rounded-2xl bg-[#15212D]/70 border border-white/15 max-w-lg mx-auto">
                <Film className="w-12 h-12 text-[#7B8C93] mx-auto mb-3" />
                <h3 className="text-lg font-bold text-white">Aucun film correspondant</h3>
                <p className="text-xs text-[#B8C4CC] mt-1.5">
                  Essayez d&apos;élargir votre recherche ou de réinitialiser les filtres.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-4 px-5 py-2 rounded-full text-xs font-bold bg-[#D40B01] text-white hover:bg-[#b00901]"
                >
                  Tout afficher
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-4">
                {filteredResults.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    onOpenTrailer={onOpenTrailer}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="-mt-2">
            {/* Rangée 1 : Tendances */}
            <MovieRow
              title="Tendances"
              movies={trendingMovies}
              onOpenTrailer={onOpenTrailer}
              lightText
            />

            {/* Rangée 2 : Nouveautés */}
            <MovieRow
              title="Nouveautés"
              movies={newReleasesMovies}
              onOpenTrailer={onOpenTrailer}
              lightText
            />

            {/* Rangée 3 : Classiques Gratuits */}
            <MovieRow
              title="Classiques du Cinéma"
              movies={archiveClassics}
              onOpenTrailer={onOpenTrailer}
              lightText
            />
          </div>
        )}

      </div>
    </div>
  );
}
