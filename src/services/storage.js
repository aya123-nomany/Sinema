/**
 * LocalStorage & SessionStorage Service Wrapper
 * Fournit une interface robuste avec try/catch, sérialisation JSON automatique,
 * et gestion sécurisée des erreurs pour les environnements sans backend.
 */

const STORAGE_PREFIX = 'sinema_';

export const storageService = {
  /**
   * Récupère un élément du localStorage
   * @param {string} key 
   * @param {*} defaultValue 
   * @returns {*}
   */
  get(key, defaultValue = null) {
    try {
      const fullKey = STORAGE_PREFIX + key;
      const item = localStorage.getItem(fullKey);
      if (item === null || item === undefined) return defaultValue;
      return JSON.parse(item);
    } catch (error) {
      console.warn(`[storageService.get] Erreur de lecture pour la clé "${key}":`, error);
      return defaultValue;
    }
  },

  /**
   * Enregistre un élément dans le localStorage
   * @param {string} key 
   * @param {*} value 
   * @returns {boolean}
   */
  set(key, value) {
    try {
      const fullKey = STORAGE_PREFIX + key;
      localStorage.setItem(fullKey, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`[storageService.set] Erreur d'écriture pour la clé "${key}":`, error);
      return false;
    }
  },

  /**
   * Supprime un élément du localStorage
   * @param {string} key 
   */
  remove(key) {
    try {
      const fullKey = STORAGE_PREFIX + key;
      localStorage.removeItem(fullKey);
    } catch (error) {
      console.warn(`[storageService.remove] Erreur de suppression pour "${key}":`, error);
    }
  },

  /**
   * Vide tout le stockage propre à l'application
   */
  clearAll() {
    try {
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith(STORAGE_PREFIX)) {
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.warn('[storageService.clearAll] Erreur lors du nettoyage:', error);
    }
  },

  // ----------------------------------------------------
  // GESTIONNAIRES SPÉCIALISÉS DU PROJET CINÉMA
  // ----------------------------------------------------

  /**
   * Films ajoutés manuellement par l'utilisateur via /ajouter
   */
  getCustomMovies() {
    return this.get('custom_movies', []);
  },

  saveCustomMovie(movie) {
    const list = this.getCustomMovies();
    const newMovie = {
      ...movie,
      id: movie.id || `custom-${Date.now()}`,
      isCustom: true,
      createdAt: new Date().toISOString(),
      vote_average: movie.vote_average || 8.0,
      vote_count: movie.vote_count || 1,
      poster_path: movie.poster_path || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80',
      backdrop_path: movie.backdrop_path || movie.poster_path || 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?auto=format&fit=crop&w=1600&q=80',
    };
    list.unshift(newMovie);
    this.set('custom_movies', list);
    return newMovie;
  },

  deleteCustomMovie(id) {
    const list = this.getCustomMovies().filter((m) => m.id !== id);
    this.set('custom_movies', list);
    return list;
  },

  /**
   * Watchlist / Ma Liste
   */
  getWatchlist() {
    return this.get('watchlist', []);
  },

  isInWatchlist(movieId) {
    const list = this.getWatchlist();
    return list.some((item) => String(item.id) === String(movieId));
  },

  toggleWatchlist(movie) {
    const list = this.getWatchlist();
    const existsIndex = list.findIndex((m) => String(m.id) === String(movie.id));
    let updated;
    if (existsIndex >= 0) {
      updated = list.filter((m) => String(m.id) !== String(movie.id));
    } else {
      updated = [{ ...movie, addedAt: new Date().toISOString() }, ...list];
    }
    this.set('watchlist', updated);
    return {
      watchlist: updated,
      isAdded: existsIndex < 0,
    };
  },

  /**
   * Notations & Critiques utilisateur
   */
  getUserRatings() {
    return this.get('user_ratings', {});
  },

  saveUserRating(movieId, rating, comment = '') {
    const ratings = this.getUserRatings();
    ratings[movieId] = {
      rating,
      comment,
      ratedAt: new Date().toISOString(),
    };
    this.set('user_ratings', ratings);
    return ratings;
  },

  /**
   * Gestion de l'intro Netflix (jouée une fois par session)
   */
  hasSeenIntro() {
    try {
      return sessionStorage.getItem(STORAGE_PREFIX + 'intro_seen') === 'true';
    } catch {
      return false;
    }
  },

  markIntroSeen() {
    try {
      sessionStorage.setItem(STORAGE_PREFIX + 'intro_seen', 'true');
    } catch {}
  },

  resetIntro() {
    try {
      sessionStorage.removeItem(STORAGE_PREFIX + 'intro_seen');
    } catch {}
  }
};
