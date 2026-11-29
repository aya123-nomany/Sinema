import React from 'react';
import { Link } from 'react-router-dom';
import { Film, Heart, Shield, Code, Sparkles, ExternalLink } from 'lucide-react';

export default function Footer({ onReplayIntro }) {
  return (
    <footer className="mt-20 border-t border-[#AA514A]/20 bg-[#0A0608] relative overflow-hidden">
      {/* Halo subtil en fond */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-[#59090D]/20 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Colonne 1: Marque & Description */}
          <div className="space-y-4 md:col-span-1">
            <Link to="/" className="flex items-center gap-3">
              <img 
                src="/logo.png" 
                alt="Sinema 3D" 
                className="h-10 w-auto object-contain filter drop-shadow-[0_2px_8px_rgba(212,11,1,0.5)]" 
              />
              <span className="font-['Cinzel'] text-xl font-bold text-white tracking-wider">
                SINEMA
              </span>
            </Link>
            <p className="text-xs text-[#B89DA8] leading-relaxed">
              Plateforme cinématographique interactive de nouvelle génération. Découvrez des chefs-d'œuvre, explorez vos bandes-annonces favorites et enrichissez votre cinémathèque personnelle.
            </p>
            <div className="pt-2 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] uppercase tracking-wider font-semibold bg-[#D40B01]/20 text-[#FBD58A] border border-[#D40B01]/30">
                <Sparkles className="w-3 h-3 text-[#E49A1A]" />
                Édition Cinéma 2026/2027
              </span>
            </div>
          </div>

          {/* Colonne 2: Liens Rapides */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-[#FBD58A]">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs text-[#B89DA8]">
              <li>
                <Link to="/" className="hover:text-white transition-colors">Accueil & Tendances</Link>
              </li>
              <li>
                <Link to="/recherche" className="hover:text-white transition-colors">Recherche Avancée</Link>
              </li>
              <li>
                <Link to="/ajouter" className="hover:text-white transition-colors">Ajouter un Film</Link>
              </li>
              <li>
                <Link to="/watchlist" className="hover:text-white transition-colors">Ma Liste de Favoris</Link>
              </li>
              <li>
                <button 
                  onClick={onReplayIntro} 
                  className="text-[#E49A1A] hover:underline flex items-center gap-1"
                >
                  <span>Rejouer l'intro Netflix 3D</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Colonne 3: Cadre Académique EFM */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-[#FBD58A]">
              Cadre Académique
            </h4>
            <div className="p-3.5 rounded-xl bg-[#140C0F] border border-[#AA514A]/30 text-xs space-y-1.5 text-[#B89DA8]">
              <p className="font-semibold text-white">iSMAGI — EFM Pratique S1</p>
              <p>Module : <span className="text-[#FBD58A]">React JS</span></p>
              <p>Filière : <span className="text-white/90">CW - L3 DEV / IOT / M3D</span></p>
              <p>Professeur : <span className="text-white/90">Nassim KHARMOUM</span></p>
            </div>
          </div>

          {/* Colonne 4: Palette & Spécifications */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-[#FBD58A]">
              Charte Graphique
            </h4>
            <p className="text-xs text-[#B89DA8]">
              Palette chromatique Drive-in Vintage extraite :
            </p>
            <div className="flex items-center gap-1.5 pt-1">
              <span className="w-6 h-6 rounded-md shadow-sm border border-white/10" style={{ backgroundColor: '#866379' }} title="#866379 (Twilight Mauve)" />
              <span className="w-6 h-6 rounded-md shadow-sm border border-white/10" style={{ backgroundColor: '#AA514A' }} title="#AA514A (Vintage Rose)" />
              <span className="w-6 h-6 rounded-md shadow-sm border border-white/10" style={{ backgroundColor: '#59090D' }} title="#59090D (Deep Burgundy)" />
              <span className="w-6 h-6 rounded-md shadow-sm border border-white/10" style={{ backgroundColor: '#D40B01' }} title="#D40B01 (Cinema Red)" />
              <span className="w-6 h-6 rounded-md shadow-sm border border-white/10" style={{ backgroundColor: '#E49A1A' }} title="#E49A1A (Amber Gold)" />
              <span className="w-6 h-6 rounded-md shadow-sm border border-white/10" style={{ backgroundColor: '#FBD58A' }} title="#FBD58A (Champagne Butter)" />
            </div>
            <p className="text-[11px] text-[#866379] pt-2">
              Persistance : LocalStorage Service (Zéro Backend requis).
            </p>
          </div>

        </div>

        {/* Barre de copyright */}
        <div className="mt-12 pt-6 border-t border-[#AA514A]/15 flex flex-col sm:flex-row items-center justify-between text-xs text-[#866379] gap-4">
          <p>© {new Date().getFullYear()} SINEMA Platform. Tous droits réservés.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-[#B89DA8]">
              Fait avec <Heart className="w-3.5 h-3.5 text-[#D40B01] fill-current" /> pour le cinéma
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
