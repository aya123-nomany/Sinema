import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FastForward, Volume2 } from 'lucide-react';

/**
 * Intro Cinématique SINEMA basée sur la vidéo officielle (/gemini_generated_video_9fba73ca.mp4) :
 * - Démarre avec le son activé par défaut (isMuted = false).
 * - Si le navigateur bloque l'autoplay avec son avant toute interaction utilisateur,
 *   bascule proprement en lecture muette et permet d'activer le son en un clic.
 * - Transition douce (zoom + fondu) à la fin de la vidéo vers la page d'accueil.
 */
export default function IntroAnimation({ onComplete }) {
  const videoRef = useRef(null);
  const [isExiting, setIsExiting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [autoplayBlockedAudio, setAutoplayBlockedAudio] = useState(false);
  const [videoSrc, setVideoSrc] = useState(() =>
    typeof document !== 'undefined' && document.readyState === 'complete'
      ? '/gemini_generated_video_9fba73ca.mp4'
      : null
  );

  const finishIntro = useCallback(() => {
    setIsExiting(true);
    setTimeout(onComplete, 550);
  }, [onComplete]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      onComplete();
      return;
    }

    const startVideoLoad = () => {
      setVideoSrc('/gemini_generated_video_9fba73ca.mp4');
    };

    let fallbackTimer = null;
    if (!videoSrc) {
      if (document.readyState === 'complete') {
        startVideoLoad();
      } else {
        window.addEventListener('load', startVideoLoad, { once: true });
        fallbackTimer = setTimeout(startVideoLoad, 600);
      }
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        finishIntro();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('load', startVideoLoad);
      if (fallbackTimer) clearTimeout(fallbackTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onComplete, finishIntro, videoSrc]);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoSrc || !videoEl) return;

    videoEl.muted = false;
    videoEl.volume = 1;
    const playPromise = videoEl.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Si le navigateur bloque l'autoplay sonore au tout premier chargement
        videoEl.muted = true;
        setIsMuted(true);
        setAutoplayBlockedAudio(true);
        videoEl.play().catch(() => {});
      });
    }
  }, [videoSrc]);

  const toggleMute = (e) => {
    e?.stopPropagation();
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const nextMuted = !isMuted;
    videoEl.muted = nextMuted;
    if (!nextMuted) {
      videoEl.volume = 1;
      videoEl.play().catch(() => {});
      setAutoplayBlockedAudio(false);
    }
    setIsMuted(nextMuted);
  };

  const handleScreenClick = () => {
    if (autoplayBlockedAudio && videoRef.current) {
      videoRef.current.muted = false;
      videoRef.current.volume = 1;
      videoRef.current.play().catch(() => {});
      setIsMuted(false);
      setAutoplayBlockedAudio(false);
    }
  };

  return (
    <div
      onClick={handleScreenClick}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#060304] overflow-hidden select-none transition-all duration-700 ${
        isExiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      aria-label="Introduction cinématographique Sinema"
    >
      {/* Halo d'ambiance rouge profond autour du cadre vidéo */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(89,9,13,0.32)_0%,rgba(6,3,4,0.96)_72%,#040203_100%)] pointer-events-none" />

      {/* Lecteur Vidéo d'Introduction */}
      <video
        ref={videoRef}
        src={videoSrc || undefined}
        autoPlay={Boolean(videoSrc)}
        muted={isMuted}
        playsInline
        preload="none"
        onEnded={finishIntro}
        onError={finishIntro}
        className="relative z-10 w-full h-full object-contain"
      />

      {/* Alerte discrète uniquement si le navigateur a bloqué le son au démarrage */}
      {autoplayBlockedAudio && (
        <button
          onClick={toggleMute}
          className="absolute bottom-20 sm:bottom-10 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D40B01]/90 hover:bg-[#D40B01] text-white shadow-[0_0_25px_rgba(212,11,1,0.6)] text-xs font-semibold tracking-wider uppercase animate-pulse"
        >
          <Volume2 className="w-4 h-4 text-[#FBD58A]" />
          <span>Activer le son</span>
        </button>
      )}

      {/* Bouton Passer l'intro en bas à droite */}
      <div className="absolute bottom-8 right-8 z-20 flex items-center">
        <button
          onClick={(e) => {
            e.stopPropagation();
            finishIntro();
          }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full glass-panel text-white/85 hover:text-white hover:border-[#D40B01] hover:bg-[#D40B01]/20 transition-all duration-300 text-xs tracking-wider uppercase group"
        >
          <span>Passer l&apos;intro</span>
          <FastForward className="w-3.5 h-3.5 text-[#E49A1A] group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Indication clavier */}
      <span className="hidden md:block absolute bottom-8 left-8 z-20 text-[11px] text-[#866379] tracking-wider">
        Appuyez sur <kbd className="px-1.5 py-0.5 rounded bg-[#1D1115] border border-[#AA514A]/40 text-white/90">Échap</kbd> pour passer
      </span>
    </div>
  );
}
