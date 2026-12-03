/**
 * Typographie et mise en page fidèle au titre exact dessiné sur l'affiche officielle de chaque film.
 * Toutes les polices utilisées sont installées localement via @fontsource.
 */

const MOVIE_POSTER_TITLES = {
  // 101 - RAMPAGE : bloc ultra-gras large en dégradé feu/magma
  101: {
    variant: 'rampage',
    primaryText: 'RAMPAGE',
    fontFamily: "'Archivo Black', sans-serif",
    letterSpacing: '0.03em',
    textTransform: 'uppercase',
    colorClass: 'text-transparent bg-clip-text bg-gradient-to-b from-[#FBD58A] via-[#E49A1A] to-[#D40B01]',
    dropShadowClass: 'drop-shadow-[0_4px_0_#59090D] drop-shadow-[0_10px_24px_rgba(212,11,1,0.8)]'
  },
  // 102 - PACIFIC RIM UPRISING : techno doré + ligne fine + UPRISING espacé
  102: {
    variant: 'split-lined',
    primaryText: 'PACIFIC RIM',
    subtitleText: 'UPRISING',
    fontFamily: "'Audiowide', sans-serif",
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    colorClass: 'text-transparent bg-clip-text bg-gradient-to-b from-[#FBD58A] via-[#E49A1A] to-[#AA514A]',
    subtitleStyle: { fontFamily: "'Michroma', sans-serif", letterSpacing: '0.52em' }
  },
  // 103 - SOLO : A STAR WARS STORY (cadre incliné orange avec sous-titre incrusté sur le bord bas)
  103: {
    variant: 'solo-box',
    primaryText: 'SOLO',
    subtitleText: 'A STAR WARS STORY',
    fontFamily: "'Archivo Black', sans-serif",
    fontStyle: 'italic',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    colorClass: 'text-transparent bg-clip-text bg-gradient-to-b from-[#FBD58A] via-[#E49A1A] to-[#D40B01]'
  },
  // 104 - RED SPARROW : blanc tall condensé très espacé
  104: {
    primaryText: 'RED SPARROW',
    fontFamily: "'Oswald', sans-serif",
    letterSpacing: '0.34em',
    textTransform: 'uppercase',
    colorClass: 'text-white',
    textShadow: '0 4px 22px rgba(212, 11, 1, 0.85)'
  },
  // 105 - TOMB RAIDER : rouge vif tall avec flèche traversante
  105: {
    variant: 'tomb-raider',
    primaryText: 'TOMB RAIDER',
    fontFamily: "'Anton', sans-serif",
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    colorClass: 'text-[#D40B01]',
    textShadow: '0 6px 24px rgba(0, 0, 0, 0.95)'
  },
  // 106 - BAD SAMARITAN : empilé large blanc légèrement texturé
  106: {
    eyebrowText: 'BAD',
    primaryText: 'SAMARITAN',
    fontFamily: "'Michroma', sans-serif",
    letterSpacing: '0.16em',
    textTransform: 'uppercase',
    colorClass: 'text-white',
    textShadow: '0 4px 20px rgba(89, 9, 13, 0.9)'
  },
  // 107 - JURASSIC WORLD : FALLEN KINGDOM (gravé or/bronze + barre dégradée)
  107: {
    primaryText: 'JURASSIC WORLD',
    subtitleText: 'FALLEN KINGDOM',
    dividerBar: true,
    fontFamily: "'Cinzel Decorative', serif",
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    colorClass: 'text-transparent bg-clip-text bg-gradient-to-b from-[#FBD58A] via-[#E49A1A] to-[#AA514A]',
    textShadow: '0 6px 28px rgba(0, 0, 0, 0.95)'
  },
  // 108 - DEADPOOL 2 : rouge métal condensé épais
  108: {
    primaryText: 'DEADPOOL 2',
    fontFamily: "'Anton', sans-serif",
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    colorClass: 'text-[#D40B01]',
    dropShadowClass: 'drop-shadow-[0_3px_0_#59090D] drop-shadow-[0_10px_26px_rgba(0,0,0,0.95)]'
  },
  // 109 - THE MEG : petit THE centré au-dessus de MEG ultra-large
  109: {
    eyebrowText: 'THE',
    primaryText: 'MEG',
    fontFamily: "'Archivo Black', sans-serif",
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    colorClass: 'text-transparent bg-clip-text bg-gradient-to-b from-[#FBD58A] via-[#E49A1A] to-[#AA514A]',
    textShadow: '0 6px 24px rgba(0, 0, 0, 0.95)'
  },
  // 110 - october : serif fin en minuscules avec fleur marguerite sur le 2e "o"
  110: {
    variant: 'october',
    primaryText: 'october',
    fontFamily: "'Cormorant Garamond', serif",
    letterSpacing: '0.04em',
    textTransform: 'lowercase',
    colorClass: 'text-white',
    textShadow: '0 6px 24px rgba(0, 0, 0, 0.9)'
  },
  // 111 - INCREDIBLES 2 : tall blanc net moderne façon Pixar
  111: {
    primaryText: 'INCREDIBLES 2',
    fontFamily: "'Oswald', sans-serif",
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    colorClass: 'text-white',
    textShadow: '0 4px 18px rgba(212, 11, 1, 0.6), 0 8px 24px rgba(0, 0, 0, 0.9)'
  },
  // 112 - VENOM : acéré chrome argenté sur ombre sombre
  112: {
    primaryText: 'VENOM',
    fontFamily: "'Metal Mania', cursive",
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    colorClass: 'text-transparent bg-clip-text bg-gradient-to-b from-white via-[#E5E7EB] to-[#866379]',
    textShadow: '0 6px 26px rgba(0, 0, 0, 0.95)'
  },
  // 113 - MISSION: IMPOSSIBLE - FALLOUT : MISSION: IMPOSSIBLE italique + FALLOUT large italique
  113: {
    eyebrowText: 'MISSION: IMPOSSIBLE',
    primaryText: 'FALLOUT',
    fontFamily: "'Michroma', sans-serif",
    fontStyle: 'italic',
    letterSpacing: '0.14em',
    textTransform: 'uppercase',
    colorClass: 'text-white',
    textShadow: '0 6px 24px rgba(212, 11, 1, 0.55)'
  },
  // 114 - SICARIO : DAY OF THE SOLDADO
  114: {
    primaryText: 'SICARIO',
    subtitleText: 'DAY OF THE SOLDADO',
    fontFamily: "'Cinzel Decorative', serif",
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    colorClass: 'text-[#FBD58A]',
    textShadow: '0 6px 24px rgba(0, 0, 0, 0.95)'
  },
  // 115 - PETER RABBIT
  115: {
    eyebrowText: 'PETER',
    primaryText: 'RABBIT',
    fontFamily: "'Fredoka', sans-serif",
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    colorClass: 'text-[#FBD58A]',
    textShadow: '0 4px 0 #AA514A, 0 8px 20px rgba(0, 0, 0, 0.85)'
  },
  // 116 - the COMMUTER
  116: {
    primaryText: 'the COMMUTER',
    fontFamily: "'Archivo Black', sans-serif",
    letterSpacing: '0.02em',
    textTransform: 'none',
    colorClass: 'text-white',
    textShadow: '0 6px 24px rgba(89, 9, 13, 0.95)'
  }
};

const DEFAULT_CINEMA_STYLE = {
  fontFamily: "'Cinzel Decorative', serif",
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  colorClass: 'text-transparent bg-clip-text bg-gradient-to-b from-[#FBD58A] via-[#E49A1A] to-[#AA514A]',
  textShadow: '0 6px 28px rgba(0, 0, 0, 0.95)',
  dividerBar: true
};

export function getTitleStyle(movie) {
  if (!movie) return DEFAULT_CINEMA_STYLE;

  if (MOVIE_POSTER_TITLES[movie.id]) {
    return MOVIE_POSTER_TITLES[movie.id];
  }

  return DEFAULT_CINEMA_STYLE;
}
