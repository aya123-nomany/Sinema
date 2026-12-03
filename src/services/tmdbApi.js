/**
 * Service TMDb API (The Movie Database)
 * Effectue les appels API réels vers TMDb via fetch.
 * En cas d'absence de clé ou d'erreur réseau, bascule élégamment sur la base de données locale
 * tout en intégrant les films créés manuellement par l'utilisateur.
 */

import { INITIAL_MOVIES } from '../data/moviesData';
import { storageService } from './storage';
import { archiveApi } from './archiveApi';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
const BACKDROP_BASE_URL = 'https://image.tmdb.org/t/p/original';

// Clé TMDb par défaut ou définie par l'utilisateur
export const getApiKey = () => {
  return import.meta.env.VITE_TMDB_API_KEY || storageService.get('tmdb_api_key', '');
};

export const setApiKey = (key) => {
  storageService.set('tmdb_api_key', key);
};

/**
 * Normalise un film TMDb vers le schéma de données unifié de l'application
 */
const formatTmdbMovie = (m) => ({
  id: m.id,
  tmdbId: m.id,
  title: m.title || m.original_title || 'Titre inconnu',
  original_title: m.original_title,
  overview: m.overview || 'Aucune description disponible pour ce film.',
  release_date: m.release_date || 'Date inconnue',
  vote_average: m.vote_average ? Number(m.vote_average.toFixed(1)) : 7.0,
  vote_count: m.vote_count || 100,
  genre: m.genres && m.genres.length > 0 ? m.genres[0].name : 'Cinéma',
  genres: m.genres ? m.genres.map(g => g.name) : ['Action', 'Drame'],
  duration: m.runtime ? `${Math.floor(m.runtime / 60)}h ${m.runtime % 60}m` : '1h 55m',
  director: 'Réalisateur International',
  cast: ['Distribution Principale', 'Casting TMDb'],
  poster_path: m.poster_path ? `${IMAGE_BASE_URL}${m.poster_path}` : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80',
  backdrop_path: m.backdrop_path ? `${BACKDROP_BASE_URL}${m.backdrop_path}` : 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1920&q=80',
  trailer_url: 'https://www.youtube.com/embed/coOKvrsmQiI',
  isApi: true,
  age_rating: '12+',
  quality: '4K Ultra HD'
});

export const tmdbApi = {
  /**
   * Récupère la liste des films populaires
   */
  async getPopularMovies() {
    const customMovies = storageService.getCustomMovies();
    const apiKey = getApiKey();

    if (apiKey) {
      try {
        const response = await fetch(`${TMDB_BASE_URL}/movie/popular?api_key=${apiKey}&language=fr-FR&page=1`);
        if (response.ok) {
          const data = await response.json();
          const apiMovies = (data.results || []).map(formatTmdbMovie);
          // Priorité aux films personnalisés ajoutés par l'utilisateur
          return [...customMovies, ...apiMovies];
        }
      } catch (err) {
        console.warn('Erreur appel TMDb popular, utilisation du fallback local:', err);
      }
    }

    // Fallback riche local + films ajoutés par l'utilisateur
    return [...customMovies, ...INITIAL_MOVIES];
  },

  /**
   * Recherche des films par mot-clé
   */
  async searchMovies(query) {
    if (!query || !query.trim()) return [];
    const normalized = query.toLowerCase().trim();
    const customMovies = storageService.getCustomMovies();
    const apiKey = getApiKey();

    // Recherche locale d'abord
    const localMatches = [...customMovies, ...INITIAL_MOVIES].filter(m => 
      (m.title && m.title.toLowerCase().includes(normalized)) ||
      (m.overview && m.overview.toLowerCase().includes(normalized)) ||
      (m.genre && m.genre.toLowerCase().includes(normalized)) ||
      (m.director && m.director.toLowerCase().includes(normalized))
    );

    if (apiKey) {
      try {
        const response = await fetch(`${TMDB_BASE_URL}/search/movie?api_key=${apiKey}&language=fr-FR&query=${encodeURIComponent(query)}&page=1`);
        if (response.ok) {
          const data = await response.json();
          const apiMatches = (data.results || []).map(formatTmdbMovie);
          
          // Fusion unique par id
          const idSet = new Set(localMatches.map(m => String(m.id)));
          const combined = [...localMatches];
          for (const m of apiMatches) {
            if (!idSet.has(String(m.id))) {
              combined.push(m);
            }
          }
          const archiveMatches = await archiveApi.searchArchiveMovies(query, 8);
          return [...combined, ...archiveMatches];
        }
      } catch (err) {
        console.warn('Erreur appel TMDb search, utilisation de la recherche locale:', err);
      }
    }

    const archiveMatches = await archiveApi.searchArchiveMovies(query, 10);
    return [...localMatches, ...archiveMatches];
  },

  /**
   * Récupère les détails complets d'un film
   */
  async getMovieDetails(id) {
    // 0. Film Internet Archive (identifiant préfixé par ia-)
    if (String(id).startsWith('ia-')) {
      const archiveMovie = await archiveApi.getArchiveMovieDetails(id);
      if (archiveMovie) return archiveMovie;
    }

    const customMovies = storageService.getCustomMovies();
    // 1. Chercher dans les films personnalisés de l'utilisateur
    const customMatch = customMovies.find(m => String(m.id) === String(id));
    if (customMatch) return customMatch;

    // 2. Chercher dans la base locale
    const localMatch = INITIAL_MOVIES.find(m => String(m.id) === String(id));
    if (localMatch) return localMatch;

    // 3. Tenter TMDb si id numérique et clé présente
    const apiKey = getApiKey();
    if (apiKey && !isNaN(Number(id))) {
      try {
        const response = await fetch(`${TMDB_BASE_URL}/movie/${id}?api_key=${apiKey}&language=fr-FR&append_to_response=credits,videos,similar,images&include_image_language=null,en,fr`);
        if (response.ok) {
          const data = await response.json();
          const formatted = formatTmdbMovie(data);
          
          // Enrichir avec réalisateur et acteurs réels si disponibles
          if (data.credits && data.credits.crew) {
            const directorObj = data.credits.crew.find(c => c.job === 'Director');
            if (directorObj) formatted.director = directorObj.name;
          }
          if (data.credits && data.credits.cast) {
            formatted.cast = data.credits.cast.slice(0, 8).map(c => c.name);
            formatted.castProfiles = data.credits.cast.slice(0, 8).map((c) => ({
              name: c.name,
              character: c.character || '',
              photo: c.profile_path ? `${IMAGE_BASE_URL}${c.profile_path}` : null,
            }));
          }
          // Détection d'un trailer YouTube
          if (data.videos && data.videos.results && data.videos.results.length > 0) {
            const trailer = data.videos.results.find(v => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'));
            if (trailer) {
              formatted.trailer_url = `https://www.youtube.com/embed/${trailer.key}`;
            }
          }
          if (data.images?.backdrops?.length > 0) {
            formatted.gallery = data.images.backdrops
              .slice(0, 9)
              .map((img) => `${BACKDROP_BASE_URL}${img.file_path}`);
          }
          if (data.images?.posters?.length > 0) {
            formatted.posters = data.images.posters
              .slice(0, 6)
              .map((img) => `${IMAGE_BASE_URL}${img.file_path}`);
          }
          return formatted;
        }
      } catch (err) {
        console.warn('Erreur appel TMDb details:', err);
      }
    }

    // Aucun trouvé
    return null;
  }
};
