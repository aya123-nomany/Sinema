import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Star, Play, Bookmark, Check, Calendar, Clock, 
  User, Film, Share2, Trash2, Sparkles, MessageSquare 
} from 'lucide-react';
import { tmdbApi } from '../services/tmdbApi';
import { storageService } from '../services/storage';
import MovieRow from '../components/MovieRow';

export default function MovieDetailPage({ onOpenTrailer }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [userComment, setUserComment] = useState('');
  const [allMovies, setAllMovies] = useState([]);
  const [showShareToast, setShowShareToast] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchMovie = async () => {
      setLoading(true);
      try {
        const data = await tmdbApi.getMovieDetails(id);
        setMovie(data);
        if (data) {
          setIsInWatchlist(storageService.isInWatchlist(data.id));
          const ratings = storageService.getUserRatings();
          if (ratings[data.id]) {
            setUserRating(ratings[data.id].rating);
            setUserComment(ratings[data.id].comment || '');
          }
        }
        const popular = await tmdbApi.getPopularMovies();
        setAllMovies(popular);
      } catch (err) {
        console.error('Erreur chargement détails film:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMovie();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0608] flex items-center justify-center pt-24">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full border-4 border-[#D40B01] border-t-transparent animate-spin" />
          <p className="text-xs text-[#B89DA8] uppercase tracking-wider">Chargement de la projection...</p>
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-[#0A0608] flex items-center justify-center px-4 pt-24">
        <div className="text-center max-w-md p-8 rounded-3xl bg-[#140C0F] border border-[#AA514A]/30">
          <Film className="w-12 h-12 text-[#AA514A] mx-auto mb-3" />
          <h2 className="text-xl font-bold text-white">Film Introuvable</h2>
          <p className="text-xs text-[#B89DA8] mt-2 mb-6">
            L'identifiant spécifié ne correspond à aucun film du catalogue actuel.
          </p>
          <Link
            to="/"
            className="px-6 py-2.5 rounded-full text-xs font-semibold bg-[#D40B01] text-white hover:bg-[#b00901]"
          >
            Retourner à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  const handleToggleWatchlist = () => {
    const res = storageService.toggleWatchlist(movie);
    setIsInWatchlist(res.isAdded);
    window.dispatchEvent(new Event('watchlistUpdated'));
  };

  const handleRate = (stars) => {
    setUserRating(stars);
    storageService.saveUserRating(movie.id, stars, userComment);
  };

  const handleCommentSave = (e) => {
    e.preventDefault();
    storageService.saveUserRating(movie.id, userRating || 5, userComment);
    alert('Votre avis a été enregistré dans le stockage local !');
  };

  const handleDeleteCustom = () => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer "${movie.title}" de votre cinémathèque ?`)) {
      storageService.deleteCustomMovie(movie.id);
      navigate('/');
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setShowShareToast(true);
    setTimeout(() => setShowShareToast(false), 2500);
  };

  const similarMovies = allMovies.filter(m => String(m.id) !== String(movie.id)).slice(0, 6);

  return (
    <div className="min-h-screen bg-[#0A0608] text-white">
      
      {/* Toast de copie de lien */}
      {showShareToast && (
        <div className="fixed top-20 right-6 z-50 px-4 py-2 rounded-xl bg-[#E49A1A] text-black font-semibold text-xs shadow-xl animate-fadeIn">
          Lien de la fiche copié dans le presse-papier !
        </div>
      )}

      {/* 1. Grande Bannière Arrière-Plan */}
      <div className="relative w-full h-[360px] sm:h-[480px] lg:h-[560px] overflow-hidden">
        <img 
          src={movie.backdrop_path || movie.poster_path} 
          alt={movie.title}
          className="w-full h-full object-cover filter brightness-[0.55] contrast-[1.1]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0608] via-[#0A0608]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0608] via-transparent to-[#0A0608]/40" />

        {/* Bouton Retour */}
        <div className="absolute top-24 left-4 sm:left-8 z-10">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-white/90 hover:text-white hover:border-[#D40B01] transition-all text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour</span>
          </button>
        </div>
      </div>

      {/* 2. Conteneur Principal de la Fiche du Film */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-40 sm:-mt-52 relative z-20 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Affiche (4 colonnes) */}
          <div className="md:col-span-4 lg:col-span-3">
            <div className="relative rounded-3xl overflow-hidden glass-card border border-[#AA514A]/40 shadow-[0_20px_50px_rgba(212,11,1,0.3)]">
              <img 
                src={movie.poster_path} 
                alt={movie.title}
                className="w-full h-auto aspect-[2/3] object-cover"
              />

              {movie.isCustom && (
                <div className="absolute top-3 left-3">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#D40B01] text-white flex items-center gap-1 shadow-lg">
                    <Sparkles className="w-3 h-3 text-[#FBD58A]" />
                    Film Créé par Vous
                  </span>
                </div>
              )}
            </div>

            {/* Actions rapides sous l'affiche */}
            <div className="mt-4 flex flex-col gap-2">
              <button
                onClick={() => onOpenTrailer(movie)}
                className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-wider bg-[#D40B01] hover:bg-[#b00901] text-white transition-all shadow-lg shadow-[#D40B01]/30"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Bande-annonce</span>
              </button>

              <button
                onClick={handleToggleWatchlist}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-semibold text-xs transition-all border ${
                  isInWatchlist
                    ? 'bg-[#E49A1A] border-[#E49A1A] text-black'
                    : 'glass-panel text-white hover:border-[#D40B01]'
                }`}
              >
                {isInWatchlist ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Dans ma liste</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4 text-[#FBD58A]" />
                    <span>Ajouter à ma liste</span>
                  </>
                )}
              </button>

              <div className="flex gap-2">
                <button
                  onClick={handleShare}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl glass-panel text-xs text-[#B89DA8] hover:text-white"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Partager</span>
                </button>

                {movie.isCustom && (
                  <button
                    onClick={handleDeleteCustom}
                    className="p-2.5 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 hover:bg-red-900/60 transition-colors"
                    title="Supprimer ce film personnalisé"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Détails Textuels & Métadonnées (8 colonnes) */}
          <div className="md:col-span-8 lg:col-span-9 space-y-6">
            
            {/* Titre & Badges */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-[#59090D] text-[#FBD58A] border border-[#AA514A]/40">
                  {movie.quality || '4K Ultra HD'}
                </span>
                <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-white/10 text-white">
                  {movie.age_rating || '12+'}
                </span>
                <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-[#E49A1A] text-black">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>{typeof movie.vote_average === 'number' ? movie.vote_average.toFixed(1) : movie.vote_average} / 10</span>
                </div>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-['Cinzel'] tracking-tight">
                {movie.title}
              </h1>

              {movie.original_title && movie.original_title !== movie.title && (
                <p className="text-xs text-[#B89DA8] mt-1 italic">
                  Titre original : {movie.original_title}
                </p>
              )}
            </div>

            {/* Tags de Genres */}
            <div className="flex flex-wrap gap-2">
              {(movie.genres || [movie.genre || 'Cinéma']).map((g) => (
                <span 
                  key={g}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-[#1D1115] border border-[#AA514A]/30 text-[#FBD58A]"
                >
                  {g}
                </span>
              ))}
            </div>

            {/* Métriques : Date, Durée, Réalisateur */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#140C0F] border border-[#AA514A]/25 text-xs">
              <div className="flex items-center gap-2.5 text-[#B89DA8]">
                <Calendar className="w-4 h-4 text-[#E49A1A]" />
                <div>
                  <p className="text-[10px] text-[#866379] uppercase">Date de sortie</p>
                  <p className="font-semibold text-white">{movie.release_date || 'Inconnue'}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-[#B89DA8]">
                <Clock className="w-4 h-4 text-[#E49A1A]" />
                <div>
                  <p className="text-[10px] text-[#866379] uppercase">Durée</p>
                  <p className="font-semibold text-white">{movie.duration || '1h 55m'}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-[#B89DA8] col-span-2 sm:col-span-1">
                <User className="w-4 h-4 text-[#E49A1A]" />
                <div>
                  <p className="text-[10px] text-[#866379] uppercase">Réalisateur</p>
                  <p className="font-semibold text-white">{movie.director || 'Non précisé'}</p>
                </div>
              </div>
            </div>

            {/* Synopsis Complet */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#FBD58A]">
                Synopsis
              </h3>
              <p className="text-sm sm:text-base text-[#D4CDD1] leading-relaxed">
                {movie.overview}
              </p>
            </div>

            {/* Casting Principal */}
            {movie.cast && movie.cast.length > 0 && (
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#FBD58A]">
                  Acteurs Principaux
                </h3>
                <div className="flex flex-wrap gap-2">
                  {movie.cast.map((actor, idx) => (
                    <span 
                      key={idx}
                      className="px-3 py-1.5 rounded-xl bg-[#140C0F] border border-[#AA514A]/20 text-xs font-medium text-white flex items-center gap-2"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#D40B01]" />
                      {actor}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Widget Interactif de Notation & Avis Utilisateur (Stocké en LocalStorage) */}
            <div className="mt-8 p-6 rounded-3xl bg-[#140C0F] border border-[#AA514A]/30 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#E49A1A]" />
                    Votre Critique & Note Personnelle
                  </h4>
                  <p className="text-xs text-[#866379]">
                    Enregistré localement dans votre profil sans serveur
                  </p>
                </div>

                {/* Étoiles interactives */}
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => handleRate(star)}
                      className="p-1 hover:scale-125 transition-transform"
                    >
                      <Star 
                        className={`w-5 h-5 ${
                          star <= userRating 
                            ? 'text-[#E49A1A] fill-[#E49A1A]' 
                            : 'text-[#866379] hover:text-[#E49A1A]'
                        }`} 
                      />
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleCommentSave} className="space-y-2">
                <textarea
                  rows={2}
                  value={userComment}
                  onChange={(e) => setUserComment(e.target.value)}
                  placeholder="Écrivez un court commentaire sur ce film (scénario, mise en scène, effets...)"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0A0608] border border-[#AA514A]/30 text-white text-xs focus:outline-none focus:border-[#D40B01]"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-[#AA514A]/40 hover:bg-[#D40B01] text-white transition-all"
                  >
                    Enregistrer mon avis
                  </button>
                </div>
              </form>
            </div>

          </div>

        </div>

        {/* 3. Rangée de Films Similaires Recommandés */}
        <div className="mt-16">
          <MovieRow 
            title="Vous Devriez Aussi Aimer" 
            subtitle="Films recommandés d'après votre sélection"
            movies={similarMovies}
            onOpenTrailer={onOpenTrailer}
          />
        </div>

      </div>
    </div>
  );
}
