import React from 'react';
import { getTitleStyle } from '../utils/titleStyles';

/**
 * Rendu vectoriel / typographique fidèle à l'affiche officielle de chaque film :
 * - SOLO encadré incliné avec "A STAR WARS STORY" sur la bordure basse
 * - PACIFIC RIM / UPRISING séparés par une ligne dorée
 * - TOMB RAIDER traversé par une flèche
 * - october avec sa fleur marguerite à la place du deuxième "o"
 * - RAMPAGE en bloc magma feu, JURASSIC WORLD gravé or, etc.
 */
export default function MovieTitleLogo({ movie, size = 'hero' }) {
  const style = getTitleStyle(movie);
  const mainTitle = style.primaryText || movie?.title || '';

  const mainSizeClass =
    size === 'hero'
      ? 'text-4xl sm:text-6xl lg:text-7xl'
      : 'text-3xl sm:text-5xl lg:text-6xl';

  // Traitement spécial : SOLO (cadre incliné façon Star Wars)
  if (style.variant === 'solo-box') {
    return (
      <div className="inline-flex flex-col items-center -rotate-2 py-2">
        <div className="relative px-7 sm:px-10 pt-2 pb-4 rounded-2xl border-[3px] border-[#E49A1A] bg-[#0A0608]/40 shadow-[0_0_24px_rgba(228,154,26,0.35)]">
          <h1
            style={{
              fontFamily: style.fontFamily,
              fontStyle: style.fontStyle,
              letterSpacing: style.letterSpacing
            }}
            className={`${mainSizeClass} font-black leading-none ${style.colorClass} drop-shadow-[0_4px_14px_rgba(212,11,1,0.65)]`}
          >
            {mainTitle}
          </h1>
          <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-2.5 bg-[#0A0608] whitespace-nowrap">
            <span
              style={{ fontFamily: "'Oswald', sans-serif" }}
              className="text-[10px] sm:text-xs font-bold italic tracking-[0.26em] text-[#FBD58A]"
            >
              {style.subtitleText}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Traitement spécial : october (avec la fleur marguerite sur le 2e "o")
  if (style.variant === 'october') {
    return (
      <h1
        style={{
          fontFamily: style.fontFamily,
          letterSpacing: style.letterSpacing,
          textShadow: style.textShadow
        }}
        className={`${mainSizeClass} font-semibold leading-none text-white flex items-center`}
      >
        <span>oct</span>
        <svg
          viewBox="0 0 40 40"
          className="w-[0.65em] h-[0.65em] mx-[0.03em] translate-y-[0.06em] text-white"
          aria-hidden="true"
        >
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="20"
              cy="8"
              rx="3.6"
              ry="7.5"
              fill="currentColor"
              transform={`rotate(${deg} 20 20)`}
            />
          ))}
          <circle cx="20" cy="20" r="4.8" fill="#E49A1A" />
        </svg>
        <span>ber</span>
      </h1>
    );
  }

  // Traitement spécial : TOMB RAIDER avec la flèche horizontale
  if (style.variant === 'tomb-raider') {
    return (
      <div className="relative inline-block">
        <h1
          style={{
            fontFamily: style.fontFamily,
            letterSpacing: style.letterSpacing,
            textShadow: style.textShadow
          }}
          className={`${mainSizeClass} font-black leading-[0.95] ${style.colorClass}`}
        >
          {mainTitle}
        </h1>
        <div className="absolute top-1/2 left-0 w-[62%] h-[3px] -translate-y-1/2 bg-[#0A0608]/90 pointer-events-none flex items-center justify-end">
          <span className="w-2 h-2 border-t-2 border-r-2 border-[#0A0608] rotate-45 translate-x-0.5" />
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-start">
      {style.eyebrowText && (
        <span
          style={{ fontFamily: "'Oswald', sans-serif" }}
          className="text-xs sm:text-base font-bold italic tracking-[0.28em] uppercase text-white/95 mb-0.5 drop-shadow"
        >
          {style.eyebrowText}
        </span>
      )}

      <h1
        style={{
          fontFamily: style.fontFamily,
          fontStyle: style.fontStyle || 'normal',
          letterSpacing: style.letterSpacing,
          textTransform: style.textTransform,
          textShadow: style.textShadow
        }}
        className={`${mainSizeClass} font-black leading-[0.96] ${style.dropShadowClass || ''} ${style.colorClass}`}
      >
        {mainTitle}
      </h1>

      {(style.dividerBar || style.variant === 'split-lined') && (
        <div
          className={`w-full my-1.5 ${
            style.variant === 'split-lined'
              ? 'h-[1px] bg-gradient-to-r from-[#E49A1A] via-[#FBD58A] to-transparent'
              : 'h-[2px] bg-gradient-to-r from-[#D40B01] via-[#FBD58A] to-transparent'
          }`}
        />
      )}

      {style.subtitleText && (
        <span
          style={style.subtitleStyle || { fontFamily: "'Oswald', sans-serif", letterSpacing: '0.32em' }}
          className="mt-0.5 text-[11px] sm:text-sm font-bold uppercase text-[#FBD58A] drop-shadow"
        >
          {style.subtitleText}
        </span>
      )}
    </div>
  );
}
