import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Sparkles, Image, Check, AlertCircle, Film, ArrowRight, Eye } from 'lucide-react';
import { storageService } from '../services/storage';
import { GENRES } from '../data/moviesData';

export default function AddMoviePage() {
  const navigate = useNavigate();

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    release_date: '',
    genre: 'Action',
    vote_average: 7.5,
    director: '',
    duration: '1h 50m',
    poster_path: '',
    trailer_url: '',
  });

  const [errors, setErrors] = useState({});
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdMovieId, setCreatedMovieId] = useState(null);

  // Exemples d'affiches prêtes à l'emploi si l'utilisateur n'en a pas
  const posterPresets = [
    'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&w=600&q=80',
  ];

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

    const finalMovie = {
      title: formData.title.trim(),
      overview: formData.description.trim(),
      release_date: formData.release_date || new Date().toISOString().split('T')[0],
      genre: formData.genre,
      genres: [formData.genre],
      vote_average: Number(formData.vote_average),
      director: formData.director.trim() || 'Réalisateur Indépendant',
      duration: formData.duration.trim() || '1h 50m',
      poster_path: formData.poster_path.trim() || posterPresets[0],
      trailer_url: formData.trailer_url.trim() || 'https://www.youtube.com/embed/coOKvrsmQiI',
    };

    const saved = storageService.saveCustomMovie(finalMovie);
    setCreatedMovieId(saved.id);
    setIsSuccess(true);
  };

  return (
    <div className="min-h-screen bg-[#0A0608] pt-28 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* En-tête */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#59090D]/50 text-[#FBD58A] border border-[#AA514A]/30 mb-3">
            <PlusCircle className="w-3.5 h-3.5 text-[#D40B01]" />
            Ajout de Contenu
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-['Cinzel']">
            Ajouter un Nouveau Film
          </h1>
          <p className="mt-2 text-sm text-[#B89DA8]">
            Enrichissez le catalogue local. Vos films sont stockés immédiatement dans le LocalStorage et apparaissent sur l'accueil et dans la recherche.
          </p>
        </div>

        {/* Message de Succès */}
        {isSuccess ? (
          <div className="p-8 rounded-3xl bg-[#140C0F] border border-[#E49A1A]/40 text-center space-y-6 shadow-2xl animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-[#E49A1A]/20 text-[#E49A1A] flex items-center justify-center mx-auto border border-[#E49A1A]/40">
              <Check className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white">Film Ajouté avec Succès !</h2>
              <p className="text-sm text-[#B89DA8] mt-1 max-w-md mx-auto">
                "{formData.title}" est maintenant disponible dans la cinémathèque. Vous pouvez consulter sa fiche détaillée ou voir la page d'accueil.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                onClick={() => navigate(`/film/${createdMovieId}`)}
                className="flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold bg-[#D40B01] hover:bg-[#b00901] text-white transition-all shadow-lg shadow-[#D40B01]/30"
              >
                <Eye className="w-4 h-4" />
                <span>Voir la fiche du film</span>
              </button>

              <button
                onClick={() => navigate('/')}
                className="flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold glass-panel text-white hover:bg-white/10"
              >
                <span>Retour à l'accueil</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  setIsSuccess(false);
                  setFormData({
                    title: '',
                    description: '',
                    release_date: '',
                    genre: 'Action',
                    vote_average: 7.5,
                    director: '',
                    duration: '1h 50m',
                    poster_path: '',
                    trailer_url: '',
                  });
                }}
                className="text-xs text-[#E49A1A] hover:underline"
              >
                + Ajouter un autre film
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Formulaire Principal (2 colonnes) */}
            <div className="lg:col-span-2 glass-card p-6 sm:p-8 rounded-3xl border border-[#AA514A]/30">
              <form onSubmit={handleSubmit} className="space-y-6">
                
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
                    className={`w-full px-4 py-3 rounded-xl bg-[#0A0608] border text-white text-sm focus:outline-none transition-all ${
                      errors.title ? 'border-[#D40B01] ring-1 ring-[#D40B01]' : 'border-[#AA514A]/30 focus:border-[#D40B01]'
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
                    className={`w-full px-4 py-3 rounded-xl bg-[#0A0608] border text-white text-sm focus:outline-none transition-all ${
                      errors.description ? 'border-[#D40B01] ring-1 ring-[#D40B01]' : 'border-[#AA514A]/30 focus:border-[#D40B01]'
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
                      className="w-full px-4 py-2.5 rounded-xl bg-[#0A0608] border border-[#AA514A]/30 text-white text-sm focus:outline-none focus:border-[#D40B01]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#B89DA8] mb-1.5">
                      Genre
                    </label>
                    <select
                      value={formData.genre}
                      onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#0A0608] border border-[#AA514A]/30 text-white text-sm focus:outline-none focus:border-[#D40B01]"
                    >
                      {GENRES.filter(g => g !== 'Tous').map(g => (
                        <option key={g} value={g} className="bg-[#140C0F]">{g}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 4. Réalisateur & Durée */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#B89DA8] mb-1.5">
                      Réalisateur
                    </label>
                    <input
                      type="text"
                      value={formData.director}
                      onChange={(e) => setFormData({ ...formData, director: e.target.value })}
                      placeholder="Ex: Christopher Nolan"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#0A0608] border border-[#AA514A]/30 text-white text-sm focus:outline-none focus:border-[#D40B01]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#B89DA8] mb-1.5">
                      Note estimée (sur 10)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="10"
                      value={formData.vote_average}
                      onChange={(e) => setFormData({ ...formData, vote_average: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#0A0608] border border-[#AA514A]/30 text-white text-sm focus:outline-none focus:border-[#D40B01]"
                    />
                  </div>
                </div>

                {/* 5. URL Affiche */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#B89DA8] mb-1.5">
                    URL de l'Affiche (Image Web)
                  </label>
                  <input
                    type="url"
                    value={formData.poster_path}
                    onChange={(e) => setFormData({ ...formData, poster_path: e.target.value })}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0A0608] border border-[#AA514A]/30 text-white text-sm focus:outline-none focus:border-[#D40B01]"
                  />
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[11px] text-[#866379]">Ou choisir un visuel prédéfini :</span>
                    {posterPresets.map((p, idx) => (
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

                {/* Bouton de Soumission */}
                <div className="pt-4 border-t border-[#AA514A]/20 flex items-center justify-between">
                  <span className="text-xs text-[#866379]">
                    * Champs strictement obligatoires
                  </span>

                  <button
                    type="submit"
                    className="flex items-center gap-2 px-8 py-3.5 rounded-full text-sm font-bold bg-[#D40B01] hover:bg-[#b00901] text-white transition-all shadow-lg shadow-[#D40B01]/40 hover:scale-105 active:scale-95"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Enregistrer le Film</span>
                  </button>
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
                <div className="aspect-[2/3] w-full bg-[#180E12] relative overflow-hidden">
                  <img
                    src={formData.poster_path || posterPresets[0]}
                    alt="Aperçu"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = posterPresets[0];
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

                <div className="p-4 space-y-1 bg-[#140C0F]">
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

              <div className="p-4 rounded-2xl bg-[#140C0F]/60 border border-[#AA514A]/20 text-xs text-[#B89DA8] space-y-1">
                <p className="font-semibold text-white">Stockage Sécurisé :</p>
                <p>
                  Ce film sera sauvegardé dans <code className="text-[#FBD58A]">localStorage</code> sous l'identifiant <code className="text-[#FBD58A]">sinema_custom_movies</code>.
                </p>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
