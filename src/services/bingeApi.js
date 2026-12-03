/**
 * Service BingeAPI (https://bingeapi.st)
 * Lecteur de streaming gratuit sans clé API ni compte, via iframe.
 * Accepte un ID TMDb (ex: 427641) ou IMDb (ex: tt2231461).
 */

const BINGE_BASE_URL = 'https://bingeapi.st/embed';

/**
 * Construit l'URL d'embed BingeAPI harmonisée avec la palette SINEMA (#D40B01 / #0A0608)
 * et les sous-titres français automatiques (sub_lang=fre&sub_os=1).
 */
export function getBingeMovieUrl(movieId, { autoplay = 1 } = {}) {
  if (!movieId) return null;
  const params = new URLSearchParams({
    color: 'D40B01',
    bg: '0A0608',
    autoplay: String(autoplay),
    sub_lang: 'fre',
    sub_os: '1',
    right_click: '0',
    title: '0'
  });
  return `${BINGE_BASE_URL}/movie/${encodeURIComponent(String(movieId))}?${params.toString()}`;
}

export function getBingeTvUrl(showId, season = 1, episode = 1, { autoplay = 1 } = {}) {
  if (!showId) return null;
  const params = new URLSearchParams({
    color: 'D40B01',
    bg: '0A0608',
    autoplay: String(autoplay),
    sub_lang: 'fre',
    sub_os: '1',
    right_click: '0'
  });
  return `${BINGE_BASE_URL}/tv/${encodeURIComponent(String(showId))}/${season}/${episode}?${params.toString()}`;
}
