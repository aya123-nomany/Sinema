import React, { useState, useEffect } from 'react';
import { Search, X, SlidersHorizontal, Film, Star, Sparkles } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import { tmdbApi } from '../services/tmdbApi';
import { GENRES } from '../data/moviesData';

export default function SearchPage({ onOpenTrailer }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState('Tous');
  const [minRating, setMinRating] = useState(0);

  // Recherche automatique avec debounce
  useEffect(() => {
    if (!query.trim()) {
      // Charger les films populaires comme suggestions initiales
      tmdbApi.getPopularMovies().then((data) => {
        setResults(data);
        setHasSearched(false);
      });
      return;
    }

    setLoading(true);
    const timeoutId = setTimeout(async () => {
      try {
        const found = await tmdbApi.searchMovies(query);
        setResults(found);
        setHasSearched(true);
      } catch (err) {
        console.error('Erreur de recherche:', err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const found = await tmdbApi.searchMovies(query);
      setResults(found);
      setHasSearched(true);
    } finally {
      setLoading(false);
    }
  };

  // Filtrage combiné par genre et note
  const filteredResults = results.filter((m) => {
    const matchesGenre = selectedGenre === 'Tous' || 
      (m.genre && m.genre.toLowerCase() === selectedGenre.toLowerCase()) ||
      (m.genres && m.genres.some(g => g.toLowerCase() === selectedGenre.toLowerCase()));
    const matchesRating = !minRating || m.vote_average >= minRating;
    return matchesGenre && matchesRating;
  });

  return (
    <div className="min-h-screen bg-[#0A0608] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* En-tête de recherche */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#59090D]/50 text-[#FBD58A] border border-[#AA514A]/30 mb-3">
            <Search className="w-3.5 h-3.5 text-[#E49A1A]" />
            Moteur de recherche SINEMA
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-['Cinzel']">
            Trouvez Votre Prochain Film
          </h1>
          <p className="mt-2 text-sm text-[#B89DA8]">
            Recherchez parmi les plus grands succès, les pépites indépendantes et vos propres créations.
          </p>
        </div>

        {/* Formulaire de recherche interactif */}
        <div className="max-w-3xl mx-auto mb-10">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <div className="absolute left-4 text-[#AA514A]">
              <Search className="w-5 h-5" />
            </div>
            
            <input 
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tapez un titre, un acteur, un réalisateur (ex: Jurassic, Deadpool, Rampage)..."
              className="w-full pl-12 pr-28 py-4 rounded-2xl bg-[#140C0F] border border-[#AA514A]/30 text-white placeholder:text-[#866379] focus:outline-none focus:border-[#D40B01] focus:ring-2 focus:ring-[#D40B01]/30 transition-all text-sm sm:text-base shadow-xl"
              autoFocus
            />

            <div className="absolute right-3 flex items-center gap-1.5">
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="p-1.5 rounded-full text-[#866379] hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#D40B01] text-white hover:bg-[#b00901] transition-all shadow-md shadow-[#D40B01]/30"
              >
                Chercher
              </button>
            </div>
          </form>

          {/* Filtres secondaires : Note minimale et Genres */}
          <div className="mt-5 p-4 rounded-2xl bg-[#140C0F]/80 border border-[#AA514A]/20 flex flex-wrap items-center justify-between gap-4 text-xs">
            {/* Filtre par note */}
            <div className="flex items-center gap-2">
              <span className="text-[#FBD58A] font-semibold flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-[#E49A1A] fill-[#E49A1A]" />
                Note min :
              </span>
              <div className="flex items-center gap-1">
                {[0, 6, 7, 8].map((score) => (
                  <button
                    key={score}
                    type="button"
                    onClick={() => setMinRating(score)}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                      minRating === score 
                        ? 'bg-[#E49A1A] text-black font-bold' 
                        : 'bg-[#1D1115] text-[#B89DA8] hover:text-white'
                    }`}
                  >
                    {score === 0 ? 'Toutes' : `${score}+`}
                  </button>
                ))}
              </div>
            </div>

            {/* Sélecteur de Genre */}
            <div className="flex items-center gap-2">
              <span className="text-[#FBD58A] font-semibold">Genre :</span>
              <select
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#1D1115] border border-[#AA514A]/30 text-white text-xs focus:outline-none focus:border-[#D40B01]"
              >
                {GENRES.map((g) => (
                  <option key={g} value={g} className="bg-[#140C0F] text-white">
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Affichage des Résultats */}
        <div>
          <div className="flex items-center justify-between mb-6 pb-2 border-b border-[#AA514A]/20">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span>{hasSearched ? 'Résultats de recherche' : 'Films Recommandés'}</span>
              <span className="px-2 py-0.5 rounded-full text-xs bg-[#59090D] text-[#FBD58A]">
                {filteredResults.length}
              </span>
            </h2>
            {query && (
              <span className="text-xs text-[#B89DA8]">
                pour le mot-clé : <strong className="text-[#FBD58A]">"{query}"</strong>
              </span>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="aspect-[2/3] rounded-2xl bg-[#180E12] animate-pulse" />
              ))}
            </div>
          ) : filteredResults.length === 0 ? (
            <div className="text-center py-20 px-4 rounded-3xl bg-[#140C0F] border border-[#AA514A]/25 max-w-lg mx-auto">
              <Film className="w-14 h-14 text-[#AA514A] mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-bold text-white">Aucun film correspondant</h3>
              <p className="text-xs text-[#B89DA8] mt-2">
                Aucun résultat pour "{query}". Vérifiez l'orthographe ou ajustez les filtres de note et genre.
              </p>
              <button
                onClick={() => {
                  setQuery('');
                  setSelectedGenre('Tous');
                  setMinRating(0);
                }}
                className="mt-5 px-5 py-2.5 rounded-full text-xs font-semibold bg-[#D40B01] text-white hover:bg-[#b00901]"
              >
                Réinitialiser la recherche
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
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

      </div>
    </div>
  );
}
