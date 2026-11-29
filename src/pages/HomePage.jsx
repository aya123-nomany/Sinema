import React, { useState, useEffect } from 'react';
import { Flame, Film, Sparkles, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import HeroBanner from '../components/HeroBanner';
import MovieRow from '../components/MovieRow';
import MovieCard from '../components/MovieCard';
import GenreBar from '../components/GenreBar';
import FeaturedPlayerBanner from '../components/FeaturedPlayerBanner';
import { tmdbApi } from '../services/tmdbApi';
import { storageService } from '../services/storage';

export default function HomePage({ onOpenTrailer }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGenre, setSelectedGenre] = useState('Tous');
  const [watchlistVersion, setWatchlistVersion] = useState(0);

  const loadMovies = async () => {
    setLoading(true);
    try {
      const data = await tmdbApi.getPopularMovies();
      setMovies(data);
    } catch (err) {
      console.error('Erreur chargement films:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMovies();
  }, []);

  const handleWatchlistChange = () => {
    setWatchlistVersion((v) => v + 1);
  };

  // Filtrage selon le genre sélectionné
  const filteredMovies = movies.filter((movie) => {
    if (selectedGenre === 'Tous') return true;
    if (movie.genre && movie.genre.toLowerCase() === selectedGenre.toLowerCase()) return true;
    if (movie.genres && movie.genres.some(g => g.toLowerCase() === selectedGenre.toLowerCase())) return true;
    return false;
  });

  const trendingMovies = movies.filter((m) => m.trending || m.vote_average >= 6.8);
  const customMovies = movies.filter((m) => m.isCustom);
  const featuredVideoMovie = movies.find((m) => m.id === 107) || movies[0];

  return (
    <div className="min-h-screen bg-[#0A0608] pb-12">
      {/* 1. Grand Hero Banner avec Carrousel de Blockbusters */}
      <HeroBanner 
        movies={movies} 
        onOpenTrailer={onOpenTrailer} 
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-10 relative z-20">
        
        {/* Alerte si des films personnalisés sont enregistrés */}
        {customMovies.length > 0 && (
          <div className="mb-6 p-4 rounded-2xl bg-[#59090D]/30 border border-[#AA514A]/40 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-xl bg-[#D40B01]/30 text-[#FBD58A]">
                <Sparkles className="w-5 h-5 text-[#E49A1A]" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">Vos films personnalisés sont intégrés</p>
                <p className="text-xs text-[#B89DA8]">
                  Vous avez {customMovies.length} film{customMovies.length > 1 ? 's' : ''} ajouté{customMovies.length > 1 ? 's' : ''} manuellement via le formulaire.
                </p>
              </div>
            </div>
            <Link
              to="/ajouter"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#D40B01] text-white hover:bg-[#b00901] transition-all"
            >
              + En ajouter un autre
            </Link>
          </div>
        )}

        {/* 2. Rangée Trends Now (Tendances actuelles) */}
        <MovieRow 
          title="Tendances Actuelles" 
          subtitle="Les films les plus visionnés cette semaine"
          icon={Flame}
          movies={trendingMovies}
          onOpenTrailer={onOpenTrailer}
          onWatchlistChange={handleWatchlistChange}
        />

        {/* 3. Section Catalogue & Filtres par Genre */}
        <section className="my-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#59090D]/40 text-[#D40B01] border border-[#AA514A]/30">
                <Film className="w-5 h-5 text-[#D40B01]" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Catalogue des Films
                </h2>
                <p className="text-xs text-[#B89DA8]">
                  {filteredMovies.length} titre{filteredMovies.length > 1 ? 's' : ''} disponible{filteredMovies.length > 1 ? 's' : ''}
                </p>
              </div>
            </div>

            {/* Barre de genres */}
            <div className="max-w-xl">
              <GenreBar 
                selectedGenre={selectedGenre} 
                onSelectGenre={setSelectedGenre} 
              />
            </div>
          </div>

          {/* Grille responsive des films */}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="aspect-[2/3] rounded-2xl bg-[#180E12] animate-pulse border border-white/5" />
              ))}
            </div>
          ) : filteredMovies.length === 0 ? (
            <div className="text-center py-16 px-4 rounded-3xl bg-[#140C0F] border border-[#AA514A]/25">
              <Film className="w-12 h-12 text-[#AA514A] mx-auto mb-3 opacity-60" />
              <h3 className="text-lg font-bold text-white">Aucun film trouvé dans ce genre</h3>
              <p className="text-xs text-[#B89DA8] mt-1 max-w-sm mx-auto">
                Essayez de sélectionner "Tous" ou ajoutez un nouveau film de cette catégorie via le formulaire d'ajout.
              </p>
              <button
                onClick={() => setSelectedGenre('Tous')}
                className="mt-4 px-4 py-2 rounded-full text-xs font-semibold bg-[#D40B01] text-white hover:bg-[#b00901]"
              >
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
              {filteredMovies.map((movie) => (
                <MovieCard 
                  key={movie.id} 
                  movie={movie} 
                  onOpenTrailer={onOpenTrailer}
                  onWatchlistChange={handleWatchlistChange}
                />
              ))}
            </div>
          )}
        </section>

        {/* 4. Bannière Lecteur Vidéo Projétée (Style Jurassic World) */}
        {featuredVideoMovie && (
          <FeaturedPlayerBanner 
            movie={featuredVideoMovie} 
            onOpenTrailer={onOpenTrailer} 
          />
        )}

        {/* 5. Rangée supplémentaire : Les Meilleurs du Box-Office */}
        <MovieRow 
          title="Les Incontournables" 
          subtitle="Classiques modernes et chefs-d'œuvre acclamés"
          icon={Sparkles}
          movies={movies.slice(6, 16)}
          onOpenTrailer={onOpenTrailer}
          onWatchlistChange={handleWatchlistChange}
        />

      </div>
    </div>
  );
}
