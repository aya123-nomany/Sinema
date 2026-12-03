/**
 * Service d'enrichissement média (sans clé API) :
 * - Récupère automatiquement les portraits réels des acteurs / réalisateurs via l'API officielle Wikipedia.
 * - Extrait les images HD officielles (backdrops, frames 1280x720 de la bande-annonce YouTube, affiches)
 *   strictement associées au film consulté.
 */

const portraitCache = new Map();

export function extractYouTubeId(url) {
  if (!url || typeof url !== 'string') return null;
  const embedMatch = url.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{6,})/);
  if (embedMatch) return embedMatch[1];
  const watchMatch = url.match(/[?&]v=([a-zA-Z0-9_-]{6,})/);
  if (watchMatch) return watchMatch[1];
  const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/);
  if (shortMatch) return shortMatch[1];
  return null;
}

/**
 * Récupère les portraits réels des membres du casting via l'API Wikipedia (CORS ouvert).
 * @param {string[]} names
 * @returns {Promise<Record<string, string>>}
 */
export async function fetchActorPortraits(names = []) {
  const cleanNames = Array.from(
    new Set(
      (names || [])
        .map((n) => (typeof n === 'string' ? n.trim() : ''))
        .filter((n) => n && !/principal|original|casting|indépendant|inconnu/i.test(n))
    )
  ).slice(0, 10);

  const result = {};
  const toFetch = [];

  for (const name of cleanNames) {
    if (portraitCache.has(name)) {
      const cached = portraitCache.get(name);
      if (cached) result[name] = cached;
    } else {
      toFetch.push(name);
    }
  }

  if (toFetch.length === 0) return result;

  try {
    const params = new URLSearchParams({
      action: 'query',
      format: 'json',
      prop: 'pageimages',
      pithumbsize: '400',
      redirects: '1',
      origin: '*',
      titles: toFetch.join('|'),
    });

    const response = await fetch(`https://en.wikipedia.org/w/api.php?${params.toString()}`);
    if (!response.ok) return result;

    const data = await response.json();
    const pages = Object.values(data?.query?.pages || {});

    // Associer les alias normalisés / redirections
    const aliasMap = new Map();
    for (const item of data?.query?.normalized || []) {
      aliasMap.set(item.to, item.from);
    }
    for (const item of data?.query?.redirects || []) {
      const origin = aliasMap.get(item.from) || item.from;
      aliasMap.set(item.to, origin);
    }

    for (const name of toFetch) {
      portraitCache.set(name, null);
    }

    for (const page of pages) {
      const src = page?.thumbnail?.source;
      if (!src) continue;
      const originalTitle = aliasMap.get(page.title) || page.title;
      // Correspondance exacte ou insensible à la casse avec la liste demandée
      const matchedName =
        toFetch.find((n) => n === originalTitle || n.toLowerCase() === originalTitle.toLowerCase()) ||
        originalTitle;
      portraitCache.set(matchedName, src);
      result[matchedName] = src;
    }
  } catch (err) {
    console.warn('[mediaEnricher.fetchActorPortraits] Erreur:', err);
  }

  return result;
}

/**
 * Construit les médias authentiques du film (vidéos, fonds d'écran HD, affiches).
 */
export function getMovieMediaAssets(movie) {
  if (!movie) {
    return { videos: [], backdrops: [], posters: [] };
  }

  const ytId = extractYouTubeId(movie.trailer_url);

  // 1. Vidéos disponibles (bande-annonce + film complet s'il existe)
  const videos = [];
  if (ytId || movie.trailer_url) {
    videos.push({
      id: 'trailer',
      title: `Bande-annonce officielle — ${movie.title}`,
      subtitle: ytId ? 'YouTube HD' : 'Lecteur Vidéo',
      mode: 'trailer',
      thumbnail: ytId
        ? `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`
        : movie.backdrop_path || movie.poster_path,
      fallbackThumbnail: ytId
        ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`
        : movie.poster_path,
    });
  }
  if (movie.isArchive || movie.tmdbId || movie.imdbId || movie.isLocalVideo) {
    videos.push({
      id: 'full-movie',
      title: `${movie.title} — Film Complet`,
      subtitle: movie.isArchive ? 'Internet Archive' : movie.isLocalVideo ? 'Vidéo importée' : 'Streaming HD',
      mode: 'movie',
      thumbnail: movie.backdrop_path || movie.poster_path,
      fallbackThumbnail: movie.poster_path,
    });
  }

  // 2. Fonds d'écran / scènes du film uniquement
  const backdropSet = new Set();
  if (Array.isArray(movie.gallery)) {
    movie.gallery.forEach((url) => url && backdropSet.add(url));
  }
  if (movie.backdrop_path) {
    backdropSet.add(movie.backdrop_path);
  }
  if (ytId) {
    backdropSet.add(`https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`);
    backdropSet.add(`https://i.ytimg.com/vi/${ytId}/maxres1.jpg`);
    backdropSet.add(`https://i.ytimg.com/vi/${ytId}/maxres2.jpg`);
    backdropSet.add(`https://i.ytimg.com/vi/${ytId}/maxres3.jpg`);
    backdropSet.add(`https://i.ytimg.com/vi/${ytId}/sddefault.jpg`);
  }

  // 3. Affiches du film
  const posterSet = new Set();
  if (movie.poster_path) {
    posterSet.add(movie.poster_path);
  }
  if (Array.isArray(movie.posters)) {
    movie.posters.forEach((url) => url && posterSet.add(url));
  }

  return {
    videos,
    backdrops: Array.from(backdropSet).slice(0, 9),
    posters: Array.from(posterSet).slice(0, 6),
  };
}

const themeCache = new Map();

const FALLBACK_THEMES = {
  Action: { primary: '#22333D', secondary: '#3A474E', accent: '#B85432' },
  Aventure: { primary: '#3B2B1C', secondary: '#594228', accent: '#C6883E' },
  Animation: { primary: '#3A1D24', secondary: '#5C2C32', accent: '#D88A38' },
  Comédie: { primary: '#3B281B', secondary: '#5D402B', accent: '#D49A42' },
  Drame: { primary: '#2A2229', secondary: '#453841', accent: '#A66F58' },
  'Science-Fiction': { primary: '#182D38', secondary: '#274B5E', accent: '#3D8598' },
  Thriller: { primary: '#29171B', secondary: '#442429', accent: '#A82628' },
  Horreur: { primary: '#1F1418', secondary: '#381F25', accent: '#8E2326' },
};

function clampChannel(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function rgbToHex(r, g, b) {
  return `#${[r, g, b].map((x) => clampChannel(x).toString(16).padStart(2, '0')).join('')}`;
}

function scaleLuminance(r, g, b, targetLum) {
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (lum <= 0.001) return [18, 24, 28];
  const factor = Math.min(1.4, targetLum / lum);
  return [clampChannel(r * factor), clampChannel(g * factor), clampChannel(b * factor)];
}

function buildThemeFromRgb([r, g, b], [ar, ag, ab]) {
  const [pr, pg, pb] = scaleLuminance(r, g, b, 0.14);
  const [sr, sg, sb] = scaleLuminance(r, g, b, 0.24);
  const [xr, xg, xb] = scaleLuminance(ar, ag, ab, 0.36);

  const primary = rgbToHex(pr, pg, pb);
  const secondary = rgbToHex(sr, sg, sb);
  const accent = rgbToHex(xr, xg, xb);

  return {
    primary,
    secondary,
    accent,
    pageBackground: `radial-gradient(circle at 22% 28%, rgba(${xr}, ${xg}, ${xb}, 0.42) 0%, transparent 48%),
      radial-gradient(circle at 80% 72%, rgba(${sr}, ${sg}, ${sb}, 0.55) 0%, transparent 52%),
      linear-gradient(155deg, ${secondary} 0%, ${primary} 55%, #121518 100%)`,
    heroScrim: `linear-gradient(to right, rgba(${pr}, ${pg}, ${pb}, 0.88) 0%, rgba(${pr}, ${pg}, ${pb}, 0.42) 55%, transparent 100%)`,
    footerBackground: `linear-gradient(125deg, rgba(${sr}, ${sg}, ${sb}, 0.45) 0%, rgba(${pr}, ${pg}, ${pb}, 0.62) 55%, rgba(${xr}, ${xg}, ${xb}, 0.35) 100%)`,
  };
}

export function getDefaultMovieTheme(genre) {
  const base = FALLBACK_THEMES[genre] || FALLBACK_THEMES.Action;
  const parse = (hex) => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
  return buildThemeFromRgb(parse(base.secondary), parse(base.accent));
}

/**
 * Extrait la palette de couleurs réelle à partir de l'affiche/fond du film via <canvas>.
 * Bascule proprement sur une palette thématique si l'image distante bloque CORS.
 */
export function extractMovieColorTheme(imageUrl, genre = 'Action') {
  const fallback = getDefaultMovieTheme(genre);
  if (!imageUrl) return Promise.resolve(fallback);
  if (themeCache.has(imageUrl)) return Promise.resolve(themeCache.get(imageUrl));

  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const size = 24;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(fallback);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        let sumR = 0;
        let sumG = 0;
        let sumB = 0;
        let weightTotal = 0;

        let bestAccent = [0, 0, 0];
        let bestSatScore = -1;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 128) continue;

          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          if (maxC < 18 || minC > 240) continue;

          const sat = (maxC - minC) / 255;
          const weight = 0.35 + sat * 2.2;
          sumR += r * weight;
          sumG += g * weight;
          sumB += b * weight;
          weightTotal += weight;

          const lum = (r + g + b) / 765;
          const accentScore = sat * (lum > 0.12 && lum < 0.85 ? 1.5 : 0.6);
          if (accentScore > bestSatScore) {
            bestSatScore = accentScore;
            bestAccent = [r, g, b];
          }
        }

        if (weightTotal === 0) {
          resolve(fallback);
          return;
        }

        const avgRgb = [sumR / weightTotal, sumG / weightTotal, sumB / weightTotal];
        const accentRgb = bestSatScore > 0.12 ? bestAccent : avgRgb;
        const theme = buildThemeFromRgb(avgRgb, accentRgb);
        themeCache.set(imageUrl, theme);
        resolve(theme);
      } catch {
        resolve(fallback);
      }
    };

    img.onerror = () => resolve(fallback);
    img.src = imageUrl;
  });
}
