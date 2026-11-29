import React, { useState, useEffect } from 'react';
import { FastForward } from 'lucide-react';

export default function IntroAnimation({ onComplete }) {
  const [phase, setPhase] = useState('entering'); // entering -> glowing -> expanding -> exiting
  const [isSkipped, setIsSkipped] = useState(false);

  useEffect(() => {
    // Vérification de la préférence d'accessibilité prefers-reduced-motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      onComplete();
      return;
    }

    // Chronologie cinématique de l'animation (3.5 secondes au total)
    const t1 = setTimeout(() => setPhase('glowing'), 800);
    const t2 = setTimeout(() => setPhase('expanding'), 2200);
    const t3 = setTimeout(() => {
      setPhase('exiting');
      setTimeout(onComplete, 600);
    }, 3400);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        skipIntro();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onComplete]);

  const skipIntro = () => {
    setIsSkipped(true);
    setPhase('exiting');
    setTimeout(onComplete, 250);
  };

  return (
    <div 
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#0A0608] overflow-hidden select-none transition-opacity duration-700 ${
        phase === 'exiting' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-label="Introduction cinématographique Sinema"
    >
      {/* Halo lumineux d'ambiance en arrière-plan (Crimson & Amber) */}
      <div 
        className={`absolute rounded-full transition-all duration-1000 blur-3xl pointer-events-none ${
          phase === 'entering' 
            ? 'w-48 h-48 bg-[#59090D]/30 scale-75' 
            : phase === 'glowing' 
            ? 'w-[550px] h-[550px] bg-[#D40B01]/30 scale-110' 
            : 'w-[900px] h-[900px] bg-gradient-to-tr from-[#D40B01]/40 via-[#AA514A]/25 to-[#E49A1A]/35 scale-125'
        }`}
      />

      {/* Particules atmosphériques subtiles */}
      <div className="absolute inset-0 bg-[radial-gradient(#FBD58A_1px,transparent_1px)] [background-size:32px_32px] opacity-10 animate-pulse pointer-events-none" />

      {/* Lignes anamorphiques horizontales (Cinema Scope Flare) */}
      <div 
        className={`absolute w-full h-[2px] bg-gradient-to-r from-transparent via-[#D40B01] to-transparent transition-all duration-1000 pointer-events-none ${
          phase === 'glowing' || phase === 'expanding' ? 'opacity-80 scale-x-100' : 'opacity-0 scale-x-50'
        }`}
      />

      {/* Conteneur Logo 3D */}
      <div className="relative flex flex-col items-center justify-center z-10 px-6 text-center">
        <div 
          className={`relative overflow-hidden transition-all duration-1000 ease-out transform ${
            phase === 'entering' 
              ? 'scale-75 opacity-0 blur-sm translate-y-4' 
              : phase === 'glowing' 
              ? 'scale-100 opacity-100 blur-0 translate-y-0' 
              : 'scale-110 opacity-100 translate-y-0'
          }`}
        >
          {/* Logo officiel du projet */}
          <img 
            src="/logo.png" 
            alt="Sinema 3D" 
            className="w-64 md:w-84 lg:w-96 h-auto object-contain filter drop-shadow-[0_15px_35px_rgba(212,11,1,0.6)]" 
          />

          {/* Balayage de lumière chromatique (Light Beam / Neon Streak) */}
          {(phase === 'glowing' || phase === 'expanding') && (
            <div className="light-sweep" />
          )}
        </div>

        {/* Typographie d'accompagnement cinématographique */}
        <div 
          className={`mt-6 tracking-[0.35em] uppercase text-xs md:text-sm font-semibold transition-all duration-700 delay-300 ${
            phase === 'entering' ? 'opacity-0 translate-y-2' : 'opacity-80 translate-y-0 text-[#FBD58A]'
          }`}
        >
          Le Cinéma Dans Toute Sa Grandeur
        </div>
      </div>

      {/* Bouton pour sauter l'intro */}
      <button
        onClick={skipIntro}
        className="absolute bottom-8 right-8 z-20 flex items-center gap-2 px-5 py-2.5 rounded-full glass-panel text-white/80 hover:text-white hover:border-[#D40B01] hover:bg-[#D40B01]/20 transition-all duration-300 text-xs tracking-wider uppercase group"
      >
        <span>Passer l'intro</span>
        <FastForward className="w-3.5 h-3.5 text-[#E49A1A] group-hover:translate-x-1 transition-transform" />
      </button>

      {/* Indication touche clavier */}
      <span className="hidden md:block absolute bottom-8 left-8 text-[11px] text-[#866379] tracking-wider">
        Appuyez sur <kbd className="px-1.5 py-0.5 rounded bg-[#1D1115] border border-[#AA514A]/40 text-white/90">Échap</kbd> pour passer
      </span>
    </div>
  );
}
