import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Star, Play, Bookmark, Check, Film, Share2, Trash2, Pencil,
  Sparkles, MessageSquare, Download, ExternalLink, Clapperboard, ChevronDown, X, Tv, User
} from 'lucide-react';
import { tmdbApi } from '../services/tmdbApi';
import { storageService } from '../services/storage';
import { isLocalVideoUrl, isDirectVideoUrl } from '../services/mediaStorage';
import {
  fetchActorPortraits,
  getMovieMediaAssets,
  extractMovieColorTheme,
  getDefaultMovieTheme,
} from '../services/mediaEnricher';
import MovieTitleLogo from '../components/MovieTitleLogo';
import MovieRow from '../components/MovieRow';

function RatingCircle({ score }) {
  const numeric = Math.min(10, Math.max(0, Number(score) || 7.5));
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - numeric / 10);

  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90 drop-shadow-lg" viewBox="0 0 96 96">
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="rgba(0, 0, 0, 0.28)"
            stroke="rgba(255, 255, 255, 0.18)"
            strokeWidth="7"
          />
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            stroke="#FACC15"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        </svg>
        <span className="absolute text-xl sm:text-2xl font-extrabold text-white tracking-tight">
          {numeric.toFixed(1)}
        </span>
      </div>
      <span className="text-[11px] font-semibold tracking-wider text-white/80">
        sinema<span className="text-[#FACC15]">_</span>
      </span>
    </div>
  );
}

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
  const [lightboxImage, setLightboxImage] = useState(null);
  const [mediaTab, setMediaTab] = useState('all');
  const [actorPortraits, setActorPortraits] = useState({});
  const [movieTheme, setMovieTheme] = useState(() => getDefaultMovieTheme('Action'));

  useEffect(() => {
    document.documentElement.style.setProperty('--footer-bg', movieTheme.footerBackground);
    document.documentElement.style.setProperty('--footer-text', '#FFFFFF');
    document.documentElement.style.setProperty('--footer-border', 'rgba(255, 255, 255, 0.14)');
    return () => {
      document.documentElement.style.removeProperty('--footer-bg');
      document.documentElement.style.removeProperty('--footer-text');
      document.documentElement.style.removeProperty('--footer-border');
    };
  }, [movieTheme]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLightboxImage(null);
    setMediaTab('all');
    setActorPortraits({});

    const fetchMovie = async () => {
      setLoading(true);
      try {
        const data = await tmdbApi.getMovieDetails(id);
        setMovie(data);
        if (data) {
          setMovieTheme(getDefaultMovieTheme(data.genre || data.genres?.[0]));
          const sourceImage = data.poster_path || data.backdrop_path;
          extractMovieColorTheme(sourceImage, data.genre || data.genres?.[0]).then((theme) => {
            setMovieTheme(theme);
          });

          setIsInWatchlist(storageService.isInWatchlist(data.id));
          const ratings = storageService.getUserRatings();
          if (ratings[data.id]) {
            setUserRating(ratings[data.id].rating);
            setUserComment(ratings[data.id].comment || '');
          } else {
            setUserRating(0);
            setUserComment('');
          }

          if (Array.isArray(data.cast) && data.cast.length > 0) {
            fetchActorPortraits(data.cast).then((portraits) => {
              setActorPortraits(portraits);
            });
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
      <div className="min-h-screen bg-transparent flex items-center justify-center pt-24">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full border-4 border-[#D40B01] border-t-transparent animate-spin" />
          <p className="text-xs text-[#B8C4C8] uppercase tracking-wider">Chargement de la projection...</p>
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center px-4 pt-24">
        <div className="text-center max-w-md p-8 rounded-3xl glass-card border border-white/15">
          <Film className="w-12 h-12 text-[#FBD58A] mx-auto mb-3" />
          <h2 className="text-xl font-bold text-white">Film Introuvable</h2>
          <p className="text-xs text-[#B8C4C8] mt-2 mb-6">
            L&apos;identifiant spécifié ne correspond à aucun film du catalogue actuel.
          </p>
          <Link
            to="/"
            className="px-6 py-2.5 rounded-full text-xs font-semibold bg-[#D40B01] text-white hover:bg-[#b00901]"
          >
            Retourner à l&apos;accueil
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

  const releaseYear = movie.release_date ? movie.release_date.split('-')[0] : '2024';
  const hasStreamPlayer = Boolean(movie.isArchive || movie.tmdbId || movie.imdbId);
  const hasLocalVideo = Boolean(
    movie.isLocalVideo || isLocalVideoUrl(movie.trailer_url) || isDirectVideoUrl(movie.trailer_url)
  );
  const genresList = (movie.genres && movie.genres.length > 0 ? movie.genres : [movie.genre || 'Cinéma']).slice(0, 4);

  const castEntries = (movie.castProfiles && movie.castProfiles.length > 0)
    ? movie.castProfiles
    : (movie.cast && movie.cast.length > 0 ? movie.cast : [movie.director || 'Casting Principal']).map((name) => ({
        name,
        character: '',
        photo: actorPortraits[name] || null,
      }));

  const { videos, backdrops, posters } = getMovieMediaAssets(movie);
  const similarMovies = allMovies.filter((m) => String(m.id) !== String(movie.id)).slice(0, 6);

  return (
    <div className="min-h-screen relative bg-transparent text-white pb-12">

      {/* Arrière-plan immersif basé sur l'image réelle du film + sa palette */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src={movie.backdrop_path || movie.poster_path}
          alt=""
          className="w-full h-full object-cover object-center scale-105 filter blur-[5px] brightness-[0.5] contrast-[1.08] saturate-[1.15] transition-all duration-700"
        />
        <div
          className="absolute inset-0 opacity-45 transition-all duration-700"
          style={{ background: movieTheme.pageBackground }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/55" />
      </div>

      {/* Toast copie de lien */}
      {showShareToast && (
        <div className="fixed top-20 right-6 z-50 px-4 py-2 rounded-xl bg-[#E49A1A] text-black font-semibold text-xs shadow-xl animate-fadeIn">
          Lien de la fiche copié dans le presse-papier !
        </div>
      )}

      {/* Lightbox galerie */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute top-6 right-6 p-2.5 rounded-full bg-white/10 hover:bg-[#D40B01] text-white transition-colors"
            aria-label="Fermer l'image"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxImage}
            alt={movie.title}
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl max-h-[88vh] w-full object-contain rounded-lg shadow-2xl"
          />
        </div>
      )}

      {/* 1. Hero Pleine Largeur avec Fondu Fluide */}
      <section className="relative z-10 w-full min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] flex items-end overflow-x-clip">
        <div
          className="absolute inset-x-0 top-0 -bottom-24 z-0 pointer-events-none"
          style={{
            WebkitMaskImage: 'linear-gradient(to bottom, black 56%, transparent 100%)',
            maskImage: 'linear-gradient(to bottom, black 56%, transparent 100%)',
          }}
        >
          <img
            src={movie.backdrop_path || movie.poster_path}
            alt={movie.title}
            className="w-full h-full object-cover object-[50%_22%] filter brightness-[0.82] contrast-[1.05]"
          />
          <div
            className="absolute inset-0 transition-all duration-700"
            style={{ background: movieTheme.heroScrim }}
          />
        </div>

        {/* Bouton Retour */}
        <div className="absolute top-24 left-4 sm:left-8 z-20">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-white/95 hover:bg-[#D40B01] hover:border-[#D40B01] transition-all text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour</span>
          </button>
        </div>

        {/* Titre & Ligne Métadonnées */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 pt-36 pb-4 w-full">
          <div className="max-w-2xl space-y-3">
            {movie.isCustom && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#D40B01] text-white shadow">
                <Sparkles className="w-3 h-3 text-[#FBD58A]" />
                Film Créé par Vous
              </span>
            )}

            <MovieTitleLogo movie={movie} size="hero" />

            <p className="text-xs sm:text-sm font-medium text-white/90 tracking-wide pt-1 drop-shadow">
              {releaseYear}
              <span className="mx-2 text-white/45">|</span>
              {movie.age_rating || '12+'}
              <span className="mx-2 text-white/45">|</span>
              {movie.duration || '1h 55m'}
              <span className="mx-2 text-white/45">|</span>
              {movie.quality || 'HD'}
            </p>
          </div>
        </div>
      </section>

      {/* Conteneur Éditorial Principal */}
      <div className="max-w-5xl mx-auto px-4 sm:px-8 relative z-20 space-y-12">

        {/* 2. Bloc Split : Poster | Réalisateur + Synopsis + Genres + Actions | Jauge Circulaire */}
        <section className="flex flex-col md:flex-row items-start md:items-center gap-6 lg:gap-8 pt-2">
          <div className="w-32 sm:w-40 aspect-[2/3] rounded-xl overflow-hidden shadow-2xl border border-white/15 shrink-0 bg-black/40">
            <img
              src={movie.poster_path}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 min-w-0 space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-white">
              Réalisé par : <span className="font-semibold text-[#FBD58A]">{movie.director || 'Réalisateur International'}</span>
            </h2>

            <p className="text-xs sm:text-sm text-white/90 leading-relaxed max-w-2xl">
              {movie.overview}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {genresList.map((g) => (
                <span
                  key={g}
                  className="px-4 py-1 rounded-full text-xs font-medium border border-white/45 text-white/95 bg-white/[0.04]"
                >
                  {g}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {hasStreamPlayer ? (
                <>
                  <button
                    onClick={() => onOpenTrailer(movie, 'movie')}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold bg-[#D40B01] hover:bg-[#b00901] text-white shadow-lg shadow-[#D40B01]/30 transition-all"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Regarder le Film</span>
                  </button>
                  <button
                    onClick={() => onOpenTrailer(movie, 'trailer')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/20 text-[#FBD58A] transition-all"
                  >
                    <Clapperboard className="w-3.5 h-3.5" />
                    <span>Annonce</span>
                  </button>
                </>
              ) : hasLocalVideo ? (
                <button
                  onClick={() => onOpenTrailer(movie, 'movie')}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold bg-[#D40B01] hover:bg-[#b00901] text-white shadow-lg shadow-[#D40B01]/30 transition-all"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Regarder la Vidéo</span>
                </button>
              ) : (
                <button
                  onClick={() => onOpenTrailer(movie, 'trailer')}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold bg-[#D40B01] hover:bg-[#b00901] text-white shadow-lg shadow-[#D40B01]/30 transition-all"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Bande-annonce</span>
                </button>
              )}

              <button
                onClick={handleToggleWatchlist}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                  isInWatchlist
                    ? 'bg-[#E49A1A] border-[#E49A1A] text-black font-bold'
                    : 'bg-white/10 border-white/20 text-white hover:border-[#FBD58A]'
                }`}
              >
                {isInWatchlist ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5 text-[#FBD58A]" />}
                <span>{isInWatchlist ? 'Dans ma liste' : 'Ma Liste'}</span>
              </button>

              <button
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-white/10 border border-white/20 text-white/90 hover:text-white transition-all"
                title="Partager"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Partager</span>
              </button>

              {movie.download_url && (
                <a
                  href={movie.download_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-white/10 border border-white/20 text-[#FBD58A] hover:bg-white/20 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>MP4</span>
                </a>
              )}

              {movie.archive_url && (
                <a
                  href={movie.archive_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-white/10 border border-white/20 text-white/90 hover:text-white transition-all"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Archive</span>
                </a>
              )}

              {!movie.archive_url && movie.tmdbId && (
                <a
                  href={`https://www.themoviedb.org/movie/${movie.tmdbId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-white/10 border border-white/20 text-[#90CEA1] hover:bg-white/20 transition-all"
                >
                  <Tv className="w-3.5 h-3.5" />
                  <span>TMDb</span>
                </a>
              )}

              {movie.isCustom && (
                <>
                  <button
                    onClick={() => navigate(`/ajouter?edit=${movie.id}`)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-white/10 border border-[#FBD58A]/40 text-[#FBD58A] hover:bg-[#E49A1A] hover:text-black transition-all"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Modifier</span>
                  </button>
                  <button
                    onClick={handleDeleteCustom}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-red-950/60 border border-red-500/40 text-red-300 hover:bg-[#D40B01] hover:text-white transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Supprimer</span>
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="self-center md:self-center">
            <RatingCircle score={movie.vote_average} />
          </div>
        </section>

        {/* 3. Têtes d'affiche (Casting avec portraits réels du film) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-bold tracking-wide text-white">
              Têtes d&apos;affiche
            </h3>
            <span className="text-xs text-[#B8C4C8]">{castEntries.length} membre{castEntries.length > 1 ? 's' : ''}</span>
          </div>

          <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 no-scrollbar">
            {castEntries.map((member, idx) => (
              <div
                key={`${member.name}-${idx}`}
                className="w-28 sm:w-32 shrink-0 rounded-xl overflow-hidden bg-black/30 backdrop-blur-sm border border-white/15 shadow-lg"
              >
                <div className="aspect-[3/4] w-full bg-[#1C2A30] flex items-center justify-center overflow-hidden">
                  {member.photo ? (
                    <img
                      src={member.photo}
                      alt={member.name}
                      loading="lazy"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-white/40 gap-1">
                      <User className="w-8 h-8" />
                    </div>
                  )}
                </div>
                <div className="p-2.5">
                  <p className="text-xs font-bold text-white leading-tight line-clamp-2">
                    {member.name}
                  </p>
                  {member.character && (
                    <p className="text-[10px] text-[#B8C4C8] mt-0.5 line-clamp-1">
                      {member.character}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Section GALLERY / MÉDIAS style TMDb */}
        <section className="space-y-5">
          <div className="text-center">
            <h3 className="text-xs font-bold uppercase tracking-[0.28em] text-white/95">
              Gallery &amp; Médias
            </h3>
            <ChevronDown className="w-4 h-4 mx-auto mt-1 text-white/75" />
          </div>

          {/* Onglets : Tout | Vidéos | Fonds d'écran | Affiches */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-5 border-b border-white/15 pb-3 text-xs sm:text-sm font-semibold">
            <button
              type="button"
              onClick={() => setMediaTab('all')}
              className={`px-3 py-1 rounded-full transition-colors ${
                mediaTab === 'all' ? 'bg-white text-[#151D1B]' : 'text-white/75 hover:text-white'
              }`}
            >
              Les plus populaires
            </button>
            <button
              type="button"
              onClick={() => setMediaTab('videos')}
              className={`px-3 py-1 rounded-full transition-colors ${
                mediaTab === 'videos' ? 'bg-white text-[#151D1B]' : 'text-white/75 hover:text-white'
              }`}
            >
              Vidéos <span className="opacity-70">{videos.length}</span>
            </button>
            <button
              type="button"
              onClick={() => setMediaTab('backdrops')}
              className={`px-3 py-1 rounded-full transition-colors ${
                mediaTab === 'backdrops' ? 'bg-white text-[#151D1B]' : 'text-white/75 hover:text-white'
              }`}
            >
              Fonds d&apos;écran <span className="opacity-70">{backdrops.length}</span>
            </button>
            <button
              type="button"
              onClick={() => setMediaTab('posters')}
              className={`px-3 py-1 rounded-full transition-colors ${
                mediaTab === 'posters' ? 'bg-white text-[#151D1B]' : 'text-white/75 hover:text-white'
              }`}
            >
              Affiches <span className="opacity-70">{posters.length}</span>
            </button>
          </div>

          {/* Contenu selon l'onglet actif */}
          {mediaTab === 'videos' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {videos.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onOpenTrailer(movie, v.mode)}
                  className="group relative aspect-video w-full overflow-hidden rounded-lg bg-black/40 border border-white/15 text-left"
                >
                  <img
                    src={v.thumbnail}
                    alt={v.title}
                    onError={(e) => {
                      if (v.fallbackThumbnail && e.currentTarget.src !== v.fallbackThumbnail) {
                        e.currentTarget.src = v.fallbackThumbnail;
                      }
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col items-center justify-center p-4">
                    <div className="w-12 h-12 rounded-full bg-[#D40B01]/90 group-hover:bg-[#D40B01] flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                      <Play className="w-5 h-5 text-white fill-current ml-0.5" />
                    </div>
                    <p className="mt-3 text-xs sm:text-sm font-bold text-white text-center line-clamp-1">
                      {v.title}
                    </p>
                    <span className="text-[11px] text-[#FBD58A]">{v.subtitle}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {mediaTab === 'posters' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {posters.map((imgSrc, index) => (
                <button
                  key={`${imgSrc}-${index}`}
                  type="button"
                  onClick={() => setLightboxImage(imgSrc)}
                  className="group relative aspect-[2/3] w-full overflow-hidden rounded-lg bg-black/30 border border-white/15"
                >
                  <img
                    src={imgSrc}
                    alt={`${movie.title} — affiche ${index + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </button>
              ))}
            </div>
          )}

          {(mediaTab === 'all' || mediaTab === 'backdrops') && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
              {mediaTab === 'all' && videos[0] && (
                <button
                  type="button"
                  onClick={() => onOpenTrailer(movie, videos[0].mode)}
                  className="group relative aspect-video w-full overflow-hidden rounded-sm bg-black/40 border border-white/15 focus:outline-none"
                  title={videos[0].title}
                >
                  <img
                    src={videos[0].thumbnail}
                    alt={videos[0].title}
                    onError={(e) => {
                      if (videos[0].fallbackThumbnail && e.currentTarget.src !== videos[0].fallbackThumbnail) {
                        e.currentTarget.src = videos[0].fallbackThumbnail;
                      }
                    }}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/15 transition-colors flex items-center justify-center">
                    <div className="w-11 h-11 rounded-full bg-black/70 border border-white/30 group-hover:bg-[#D40B01] flex items-center justify-center transition-all group-hover:scale-110">
                      <Play className="w-4 h-4 text-white fill-current ml-0.5" />
                    </div>
                  </div>
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/75 text-[10px] font-bold text-[#FBD58A]">
                    Bande-annonce
                  </span>
                </button>
              )}

              {backdrops.map((imgSrc, index) => (
                <button
                  key={`${imgSrc}-${index}`}
                  type="button"
                  data-gallery-tile
                  onClick={() => setLightboxImage(imgSrc)}
                  className="group relative aspect-video w-full overflow-hidden rounded-sm bg-black/30 border border-white/10 focus:outline-none"
                >
                  <img
                    src={imgSrc}
                    alt={`${movie.title} — scène ${index + 1}`}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.closest('[data-gallery-tile]')?.classList.add('hidden');
                    }}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* 5. Citation / Tagline centrée */}
        <div className="py-4 text-center">
          <p className="text-sm sm:text-base font-medium italic text-white/90">
            &ldquo;{movie.tagline || `${movie.title} — Une œuvre incontournable du grand écran.`}&rdquo;
          </p>
        </div>

        {/* 6. Avis & Note Personnelle épurés (sans cadre lourd) */}
        <section className="pt-8 border-t border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-4 h-4 text-[#E49A1A]" />
              <h4 className="text-sm sm:text-base font-bold text-white">
                Votre Critique &amp; Note Personnelle
              </h4>
              {userRating > 0 && (
                <span className="text-xs font-semibold text-[#FBD58A]">
                  ({userRating}/5)
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => handleRate(star)}
                  className="p-1 hover:scale-125 transition-transform"
                  title={`Noter ${star}/5`}
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= userRating
                        ? 'text-[#E49A1A] fill-[#E49A1A]'
                        : 'text-white/30 hover:text-[#E49A1A]'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleCommentSave} className="relative flex items-center gap-2">
            <input
              type="text"
              value={userComment}
              onChange={(e) => setUserComment(e.target.value)}
              placeholder="Partagez votre court avis sur ce film..."
              className="w-full pl-5 pr-36 py-3 rounded-full bg-white/[0.07] backdrop-blur-sm border border-white/15 text-white text-xs sm:text-sm placeholder:text-white/45 focus:outline-none focus:border-[#FBD58A]/60 transition-all"
            />
            <button
              type="submit"
              className="absolute right-1.5 px-5 py-2 rounded-full text-xs font-bold bg-[#D40B01] hover:bg-[#b00901] text-white transition-all"
            >
              Enregistrer
            </button>
          </form>
        </section>

        {/* 8. Rangée de Films Similaires */}
        <div>
          <MovieRow
            title="Vous Devriez Aussi Aimer"
            subtitle="Films recommandés d'après votre sélection"
            movies={similarMovies}
            onOpenTrailer={onOpenTrailer}
            lightText
          />
        </div>

      </div>
    </div>
  );
}
