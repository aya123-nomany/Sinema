import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  PlusCircle, Sparkles, Check, AlertCircle, Film, ArrowRight,
  Eye, Play, Pencil, Trash2, Save, X, Video, Upload, Image as ImageIcon, FileVideo
} from 'lucide-react';
import { storageService } from '../services/storage';
import {
  readAndOptimizeImage,
  saveLocalVideo,
  deleteLocalVideo,
  isLocalVideoUrl,
  formatFileSize,
} from '../services/mediaStorage';
import { GENRES } from '../data/moviesData';
import { useSlateTheme } from '../hooks/useSlateTheme';

const DEFAULT_TRAILER_URL = 'https://www.youtube.com/embed/coOKvrsmQiI';

const POSTER_PRESETS = [
  'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&w=600&q=80',
];

const EMPTY_FORM = {
  title: '',
  description: '',
  release_date: '',
  genre: 'Action',
  vote_average: 7.5,
  director: '',
  duration: '1h 50m',
  poster_path: '',
  trailer_url: '',
  isLocalVideo: false,
  localVideoName: '',
  localVideoSize: 0,
};

function normalizeVideoUrl(url) {
  const trimmed = (url || '').trim();
  if (!trimmed) return DEFAULT_TRAILER_URL;
  if (isLocalVideoUrl(trimmed)) return trimmed;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/shorts/')[1]?.split('/')[0];
        if (id) return `https://www.youtube.com/embed/${id}`;
      }
    }
  } catch {
    return trimmed;
  }

  return trimmed;
}

function movieToForm(movie) {
  const hasLocalVid = Boolean(movie.isLocalVideo || isLocalVideoUrl(movie.trailer_url));
  return {
    title: movie.title || '',
    description: movie.overview || movie.description || '',
    release_date: movie.release_date || '',
    genre: movie.genre || movie.genres?.[0] || 'Action',
    vote_average: movie.vote_average ?? 7.5,
    director: movie.director || '',
    duration: movie.duration || '1h 50m',
    poster_path: movie.poster_path || '',
    trailer_url: movie.trailer_url || '',
    isLocalVideo: hasLocalVid,
    localVideoName: movie.localVideoName || '',
    localVideoSize: movie.localVideoSize || 0,
  };
}

export default function AddMoviePage({ onOpenTrailer }) {
  useSlateTheme();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [mediaError, setMediaError] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [savedMovie, setSavedMovie] = useState(null);
  const [lastAction, setLastAction] = useState('create');
  const [editingMovieId, setEditingMovieId] = useState(null);
  const [customMovies, setCustomMovies] = useState(() => storageService.getCustomMovies());

  const refreshCustomMovies = useCallback(() => {
    setCustomMovies(storageService.getCustomMovies());
  }, []);

  useEffect(() => {
    window.addEventListener('customMoviesUpdated', refreshCustomMovies);
    return () => window.removeEventListener('customMoviesUpdated', refreshCustomMovies);
  }, [refreshCustomMovies]);

  const startEditing = useCallback((movie) => {
    if (!movie) return;
    setEditingMovieId(movie.id);
    setFormData(movieToForm(movie));
    setErrors({});
    setMediaError('');
    setIsSuccess(false);
    setSavedMovie(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Permet d'ouvrir directement la modification via /ajouter?edit=<id>
  useEffect(() => {
    const editId = searchParams.get('edit');
    if (!editId) return;
    const target = storageService.getCustomMovies().find((m) => String(m.id) === String(editId));
    if (target) {
      startEditing(target);
    }
  }, [searchParams, startEditing]);

  const resetForm = () => {
    // Si une nouvelle vidéo locale n'a pas encore été associée à un film sauvegardé, la nettoyer
    if (!editingMovieId && isLocalVideoUrl(formData.trailer_url)) {
      deleteLocalVideo(formData.trailer_url);
    }
    setFormData(EMPTY_FORM);
    setErrors({});
    setMediaError('');
    setEditingMovieId(null);
    setIsSuccess(false);
    setSavedMovie(null);
    if (searchParams.get('edit')) {
      setSearchParams({}, { replace: true });
    }
  };

  const handleImageFileSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setMediaError('');
    setUploadingImage(true);
    try {
      const optimizedDataUrl = await readAndOptimizeImage(file);
      setFormData((prev) => ({ ...prev, poster_path: optimizedDataUrl }));
    } catch (err) {
      setMediaError(err.message || "Impossible d'importer cette image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleVideoFileSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setMediaError('');
    setUploadingVideo(true);
    try {
      // Nettoie une éventuelle vidéo temporaire non encore enregistrée sur un film en cours de création
      if (!editingMovieId && isLocalVideoUrl(formData.trailer_url)) {
        await deleteLocalVideo(formData.trailer_url);
      }
      const saved = await saveLocalVideo(file);
      setFormData((prev) => ({
        ...prev,
        trailer_url: saved.url,
        isLocalVideo: true,
        localVideoName: saved.name,
        localVideoSize: saved.size,
      }));
    } catch (err) {
      setMediaError(err.message || "Impossible d'importer cette vidéo.");
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleClearLocalVideo = async () => {
    if (!editingMovieId && isLocalVideoUrl(formData.trailer_url)) {
      await deleteLocalVideo(formData.trailer_url);
    }
    setFormData((prev) => ({
      ...prev,
      trailer_url: '',
      isLocalVideo: false,
      localVideoName: '',
      localVideoSize: 0,
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = 'Le titre du film est obligatoire.';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'La description / synopsis est obligatoire.';
    } else if (formData.description.trim().length < 10) {
      newErrors.description = 'La description doit comporter au moins 10 caractères.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const normalizedUrl = normalizeVideoUrl(formData.trailer_url);
    const hasLocalVid = isLocalVideoUrl(normalizedUrl);

    const finalMovie = {
      title: formData.title.trim(),
      overview: formData.description.trim(),
      release_date: formData.release_date || new Date().toISOString().split('T')[0],
      genre: formData.genre,
      genres: [formData.genre],
      vote_average: Number(formData.vote_average) || 7.5,
      director: formData.director.trim() || 'Réalisateur Indépendant',
      duration: formData.duration.trim() || '1h 50m',
      poster_path: formData.poster_path.trim() || POSTER_PRESETS[0],
      trailer_url: normalizedUrl,
      isLocalVideo: hasLocalVid,
      localVideoName: hasLocalVid ? formData.localVideoName : '',
      localVideoSize: hasLocalVid ? formData.localVideoSize : 0,
    };

    let result;
    if (editingMovieId) {
      result = storageService.updateCustomMovie(editingMovieId, finalMovie);
      setLastAction('edit');
      setEditingMovieId(null);
      if (searchParams.get('edit')) {
        setSearchParams({}, { replace: true });
      }
    } else {
      result = storageService.saveCustomMovie(finalMovie);
      setLastAction('create');
    }

    if (!result) {
      setMediaError("Impossible de sauvegarder : l'image choisie dépasse la capacité du stockage local.");
      return;
    }

    setSavedMovie(result);
    setIsSuccess(true);
    refreshCustomMovies();
  };

  const handleDeleteMovie = (movie) => {
    if (!movie) return;
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer "${movie.title}" ?`)) return;

    storageService.deleteCustomMovie(movie.id);
    if (String(editingMovieId) === String(movie.id) || String(savedMovie?.id) === String(movie.id)) {
      setFormData(EMPTY_FORM);
      setEditingMovieId(null);
      setIsSuccess(false);
      setSavedMovie(null);
    }
    refreshCustomMovies();
  };

  const handleWatchMovie = (movie) => {
    if (!movie) return;
    if (onOpenTrailer) {
      onOpenTrailer(movie, 'auto');
    } else {
      navigate(`/film/${movie.id}`);
    }
  };

  const inputBaseClass =
    'w-full px-4 py-2.5 rounded-xl bg-white/[0.06] backdrop-blur-sm border border-[#AA514A]/30 text-white text-sm placeholder:text-[#866379] focus:outline-none focus:border-[#D40B01] transition-all';

  const isLocalPosterImported = formData.poster_path.startsWith('data:image/');
  const isLocalVideoAttached = isLocalVideoUrl(formData.trailer_url);

  return (
    <div className="min-h-screen relative bg-transparent pt-28 pb-20">
      <div className="fixed inset-0 z-0 pointer-events-none slate-cinema-bg" />
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

        {/* En-tête */}
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-['Cinzel']">
            {editingMovieId ? 'Modifier le Film' : 'Ajouter un Nouveau Film'}
          </h1>
          <p className="mt-2 text-sm text-[#B8C4CC]">
            Importez une image ou une vidéo depuis votre PC, modifiez, visionnez ou supprimez vos films personnels.
          </p>
        </div>

        {/* Message de Succès avec actions Voir / Regarder / Modifier / Supprimer */}
        {isSuccess && savedMovie ? (
          <div className="p-8 rounded-3xl glass-card border border-[#E49A1A]/40 text-center space-y-6 shadow-2xl animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-[#E49A1A]/20 text-[#E49A1A] flex items-center justify-center mx-auto border border-[#E49A1A]/40">
              <Check className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white">
                {lastAction === 'edit' ? 'Film Modifié avec Succès !' : 'Film Ajouté avec Succès !'}
              </h2>
              <p className="text-sm text-[#B89DA8] mt-1 max-w-md mx-auto">
                "{savedMovie.title}" est prêt dans votre cinémathèque. Que souhaitez-vous faire maintenant ?
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleWatchMovie(savedMovie)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold bg-white hover:bg-[#FBD58A] text-[#0A0608] transition-all shadow-lg"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Regarder</span>
              </button>

              <button
                type="button"
                onClick={() => navigate(`/film/${savedMovie.id}`)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold bg-[#D40B01] hover:bg-[#b00901] text-white transition-all shadow-lg shadow-[#D40B01]/30"
              >
                <Eye className="w-4 h-4" />
                <span>Voir la fiche</span>
              </button>

              <button
                type="button"
                onClick={() => startEditing(savedMovie)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold glass-panel text-[#FBD58A] hover:border-[#E49A1A] transition-all"
              >
                <Pencil className="w-4 h-4" />
                <span>Modifier</span>
              </button>

              <button
                type="button"
                onClick={() => handleDeleteMovie(savedMovie)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-red-950/50 border border-red-500/40 text-red-300 hover:bg-red-900/70 transition-all"
              >
                <Trash2 className="w-4 h-4" />
                <span>Supprimer</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="inline-flex items-center gap-1.5 text-[#B89DA8] hover:text-white transition-colors"
              >
                <span>Retour à l'accueil</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setFormData(EMPTY_FORM);
                  setEditingMovieId(null);
                  setIsSuccess(false);
                  setSavedMovie(null);
                }}
                className="text-[#E49A1A] hover:underline font-semibold"
              >
                + Ajouter un autre film
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Formulaire Principal (2 colonnes) */}
            <div className="lg:col-span-2 glass-card p-6 sm:p-8 rounded-3xl border border-[#AA514A]/30">
              <form onSubmit={handleSubmit} className="space-y-5">

                {mediaError && (
                  <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-xs text-red-200 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{mediaError}</span>
                  </div>
                )}

                {/* 1. Titre (Obligatoire) */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#FBD58A] mb-1.5">
                    Titre du film <span className="text-[#D40B01]">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Ex: Inception, Interstellar, Dune..."
                    className={`w-full px-4 py-3 rounded-xl bg-white/[0.06] backdrop-blur-sm border text-white text-sm placeholder:text-[#866379] focus:outline-none transition-all ${errors.title ? 'border-[#D40B01] ring-1 ring-[#D40B01]' : 'border-[#AA514A]/30 focus:border-[#D40B01]'
                      }`}
                  />
                  {errors.title && (
                    <p className="mt-1.5 text-xs text-[#D40B01] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.title}
                    </p>
                  )}
                </div>

                {/* 2. Description (Obligatoire) */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#FBD58A] mb-1.5">
                    Description / Synopsis <span className="text-[#D40B01]">*</span>
                  </label>
                  <textarea
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Racontez brièvement l'intrigue et l'univers du film..."
                    className={`w-full px-4 py-3 rounded-xl bg-white/[0.06] backdrop-blur-sm border text-white text-sm placeholder:text-[#866379] focus:outline-none transition-all ${errors.description ? 'border-[#D40B01] ring-1 ring-[#D40B01]' : 'border-[#AA514A]/30 focus:border-[#D40B01]'
                      }`}
                  />
                  {errors.description && (
                    <p className="mt-1.5 text-xs text-[#D40B01] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.description}
                    </p>
                  )}
                </div>

                {/* 3. Date de sortie (Optionnelle) & Genre */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#B89DA8] mb-1.5">
                      Date de sortie (Optionnelle)
                    </label>
                    <input
                      type="date"
                      value={formData.release_date}
                      onChange={(e) => setFormData({ ...formData, release_date: e.target.value })}
                      className={inputBaseClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#B89DA8] mb-1.5">
                      Genre
                    </label>
                    <select
                      value={formData.genre}
                      onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                      className={inputBaseClass}
                    >
                      {GENRES.filter((g) => g !== 'Tous').map((g) => (
                        <option key={g} value={g} className="bg-[#1b0b10] text-white">{g}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 4. Réalisateur, Durée & Note */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#B89DA8] mb-1.5">
                      Réalisateur
                    </label>
                    <input
                      type="text"
                      value={formData.director}
                      onChange={(e) => setFormData({ ...formData, director: e.target.value })}
                      placeholder="Ex: Christopher Nolan"
                      className={inputBaseClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#B89DA8] mb-1.5">
                      Durée
                    </label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      placeholder="Ex: 2h 10m"
                      className={inputBaseClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#B89DA8] mb-1.5">
                      Note estimée (/10)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="10"
                      value={formData.vote_average}
                      onChange={(e) => setFormData({ ...formData, vote_average: e.target.value })}
                      className={inputBaseClass}
                    />
                  </div>
                </div>

                {/* 5. Affiche : URL Web OU Import depuis le PC */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B89DA8]">
                      <ImageIcon className="w-3.5 h-3.5 text-[#FBD58A]" />
                      Affiche du Film (PC ou URL Web)
                    </label>

                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileSelect}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingImage}
                      onClick={() => imageInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#59090D]/70 hover:bg-[#D40B01] text-[#FBD58A] hover:text-white border border-[#AA514A]/40 transition-all disabled:opacity-50"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingImage ? 'Importation...' : 'Importer une image (PC)'}</span>
                    </button>
                  </div>

                  {isLocalPosterImported ? (
                    <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white/[0.08] border border-[#E49A1A]/40 text-xs">
                      <span className="text-[#FBD58A] font-medium truncate">
                        Image importée depuis votre PC (prête)
                      </span>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, poster_path: '' })}
                        className="inline-flex items-center gap-1 text-red-300 hover:text-red-200 font-semibold shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Retirer</span>
                      </button>
                    </div>
                  ) : (
                    <input
                      type="url"
                      value={formData.poster_path}
                      onChange={(e) => setFormData({ ...formData, poster_path: e.target.value })}
                      placeholder="https://images.unsplash.com/photo-... ou importez depuis votre PC"
                      className={inputBaseClass}
                    />
                  )}

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[#866379]">Ou visuel prédéfini :</span>
                    {POSTER_PRESETS.map((p, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFormData({ ...formData, poster_path: p })}
                        className="w-6 h-6 rounded-md overflow-hidden border border-[#AA514A]/50 hover:scale-110 transition-transform"
                      >
                        <img src={p} alt="Preset" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* 6. Vidéo : Import depuis le PC OU URL YouTube / MP4 */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B89DA8]">
                      <Video className="w-3.5 h-3.5 text-[#E49A1A]" />
                      Vidéo / Film (PC ou Lien YouTube / MP4)
                    </label>

                    <input
                      ref={videoInputRef}
                      type="file"
                      accept="video/*"
                      onChange={handleVideoFileSelect}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingVideo}
                      onClick={() => videoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#59090D]/70 hover:bg-[#D40B01] text-[#FBD58A] hover:text-white border border-[#AA514A]/40 transition-all disabled:opacity-50"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingVideo ? 'Chargement vidéo...' : 'Importer une vidéo (PC)'}</span>
                    </button>
                  </div>

                  {isLocalVideoAttached ? (
                    <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white/[0.08] border border-[#E49A1A]/40 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileVideo className="w-4 h-4 text-[#E49A1A] shrink-0" />
                        <span className="text-[#FBD58A] font-medium truncate">
                          {formData.localVideoName || 'Vidéo locale importée'}
                          {formData.localVideoSize ? ` (${formatFileSize(formData.localVideoSize)})` : ''}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearLocalVideo}
                        className="inline-flex items-center gap-1 text-red-300 hover:text-red-200 font-semibold shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Retirer</span>
                      </button>
                    </div>
                  ) : (
                    <input
                      type="url"
                      value={formData.trailer_url}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          trailer_url: e.target.value,
                          isLocalVideo: false,
                          localVideoName: '',
                          localVideoSize: 0,
                        })
                      }
                      placeholder="Lien YouTube, URL .mp4 ou importez une vidéo depuis votre PC"
                      className={inputBaseClass}
                    />
                  )}
                </div>

                {/* Boutons de Soumission */}
                <div className="pt-4 border-t border-[#AA514A]/20 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#866379]">
                    * Champs strictement obligatoires
                  </span>

                  <div className="flex items-center gap-3">
                    {editingMovieId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="flex items-center gap-1.5 px-5 py-3 rounded-full text-sm font-semibold glass-panel text-[#B89DA8] hover:text-white transition-all"
                      >
                        <X className="w-4 h-4" />
                        <span>Annuler</span>
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={uploadingImage || uploadingVideo}
                      className="flex items-center gap-2 px-7 py-3 rounded-full text-sm font-bold bg-[#D40B01] hover:bg-[#b00901] text-white transition-all shadow-lg shadow-[#D40B01]/40 hover:scale-105 active:scale-95 disabled:opacity-50"
                    >
                      {editingMovieId ? <Save className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
                      <span>{editingMovieId ? 'Enregistrer les modifications' : 'Enregistrer le Film'}</span>
                    </button>
                  </div>
                </div>

              </form>
            </div>

            {/* Prévisualisation en Direct de la Carte (1 colonne) */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#FBD58A] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#E49A1A]" />
                Aperçu en Direct
              </h3>

              <div className="rounded-2xl overflow-hidden glass-card border border-[#AA514A]/40 max-w-[280px] mx-auto">
                <div className="aspect-[2/3] w-full bg-white/[0.04] relative overflow-hidden">
                  <img
                    src={formData.poster_path || POSTER_PRESETS[0]}
                    alt="Aperçu"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = POSTER_PRESETS[0];
                    }}
                  />
                  <div className="absolute top-2.5 left-2.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D40B01] text-white">
                      Personnalisé
                    </span>
                  </div>
                  <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-xs font-bold bg-black/75 text-[#FBD58A]">
                    ★ {formData.vote_average || '7.5'}
                  </div>
                </div>

                <div className="p-4 space-y-1 bg-white/[0.04]">
                  <div className="text-[11px] text-[#A58E97]">
                    {formData.release_date ? formData.release_date.split('-')[0] : '2026'} • {formData.genre}
                  </div>
                  <h4 className="text-sm font-bold text-white line-clamp-1">
                    {formData.title || 'Titre de votre film'}
                  </h4>
                  <p className="text-xs text-[#866379] line-clamp-3 leading-relaxed">
                    {formData.description || 'La description et le synopsis apparaîtront ici...'}
                  </p>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Section de gestion : Mes Films Ajoutés */}
        <section className="space-y-5 pt-4 border-t border-white/15">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#15212D] border border-white/15">
                <Film className="w-4 h-4 text-[#FBD58A]" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white font-['Cinzel']">
                  Mes Films Ajoutés ({customMovies.length})
                </h2>
                <p className="text-xs text-[#B8C4CC]">
                  Consultez, regardez, modifiez ou supprimez les films que vous avez créés.
                </p>
              </div>
            </div>
          </div>

          {customMovies.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#15212D]/70 border border-white/15 text-center text-sm text-[#B8C4CC]">
              Aucun film personnalisé ajouté pour le moment. Remplissez le formulaire ci-dessus pour ajouter votre premier film.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {customMovies.map((movie) => {
                const year = movie.release_date ? movie.release_date.split('-')[0] : '2026';
                const isBeingEdited = String(editingMovieId) === String(movie.id);

                return (
                  <div
                    key={movie.id}
                    className={`flex gap-4 p-4 rounded-2xl glass-card border transition-all ${isBeingEdited
                      ? 'border-[#E49A1A] ring-1 ring-[#E49A1A]/50'
                      : 'border-[#AA514A]/25 hover:border-[#AA514A]/50'
                      }`}
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/film/${movie.id}`)}
                      className="w-20 h-28 flex-shrink-0 rounded-xl overflow-hidden border border-[#AA514A]/30 bg-white/[0.04]"
                      title={`Voir la fiche de ${movie.title}`}
                    >
                      <img
                        src={movie.poster_path || POSTER_PRESETS[0]}
                        alt={movie.title}
                        onError={(e) => {
                          e.target.src = POSTER_PRESETS[0];
                        }}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    </button>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-bold text-white truncate">
                            {movie.title}
                          </h3>
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-black/50 text-[#FBD58A] flex-shrink-0">
                            ★ {Number(movie.vote_average || 0).toFixed(1)}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#FBD58A]/80 mt-0.5">
                          {year} • {movie.genre || 'Cinéma'} • {movie.duration || '1h 50m'}
                          {(movie.isLocalVideo || isLocalVideoUrl(movie.trailer_url)) ? ' • Vidéo PC' : ''}
                        </p>
                        <p className="text-xs text-[#B89DA8] line-clamp-2 mt-1.5">
                          {movie.overview || movie.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        <button
                          type="button"
                          onClick={() => handleWatchMovie(movie)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-[#0A0608] hover:bg-[#FBD58A] transition-colors"
                          title="Regarder"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Regarder</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => navigate(`/film/${movie.id}`)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold glass-panel text-white hover:border-[#D40B01] transition-colors"
                          title="Voir la fiche"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Voir</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => startEditing(movie)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold glass-panel text-[#FBD58A] hover:border-[#E49A1A] transition-colors"
                          title="Modifier ce film"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Modifier</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteMovie(movie)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-950/50 border border-red-500/35 text-red-300 hover:bg-red-900/70 transition-colors"
                          title="Supprimer ce film"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Supprimer</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
