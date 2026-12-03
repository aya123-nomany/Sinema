/**
 * Service Internet Archive API (archive.org)
 * API publique 100% gratuite et sans clé API pour récupérer des films complets du domaine public,
 * leurs métadonnées, leurs affiches, leur lecteur complet (/embed/) et leur bande-annonce/aperçu.
 */

const ARCHIVE_SEARCH_URL = 'https://archive.org/advancedsearch.php';
const ARCHIVE_METADATA_URL = 'https://archive.org/metadata';
const ARCHIVE_IMG_URL = 'https://archive.org/services/img';
const ARCHIVE_EMBED_URL = 'https://archive.org/embed';
const ARCHIVE_DOWNLOAD_URL = 'https://archive.org/download';

// Termes exclus pour garder un catalogue familial et adapté à une présentation académique
const BLOCKED_TERMS = [
  'sex',
  'nazi',
  'concentration camp',
  'exploitation',
  'nudity',
  'nudist',
  'naked',
  'erotic',
  'porn',
  'adult',
  'reefer',
  'bee girls',
  'cukesim',
  'bloody pit',
  'witch'
];

// Bandes-annonces officielles vérifiées pour les grands classiques d'Internet Archive
const ARCHIVE_TRAILERS = {
  his_girl_friday: 'https://www.youtube.com/embed/-IS-KvD2_Zo',
  house_on_haunted_hill_ipod: 'https://www.youtube.com/embed/Bsa9ymSDoJ0',
  JungleBook: 'https://www.youtube.com/embed/ldf6qS9qsBY',
  ThePhantomoftheOpera: 'https://www.youtube.com/embed/HYvbaILyc2s'
};

const stripHtml = (raw) => {
  if (!raw) return '';
  const str = Array.isArray(raw) ? raw.join(' ') : String(raw);
  return str.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
};

const isCleanItem = (doc) => {
  const haystack = `${doc.identifier || ''} ${doc.title || ''} ${
    Array.isArray(doc.subject) ? doc.subject.join(' ') : doc.subject || ''
  }`.toLowerCase();
  return !BLOCKED_TERMS.some((term) => haystack.includes(term));
};

const inferGenre = (subject) => {
  const text = (Array.isArray(subject) ? subject.join(' ') : subject || '').toLowerCase();
  if (text.includes('comedy') || text.includes('chaplin') || text.includes('slapstick')) return 'Comédie';
  if (text.includes('horror') || text.includes('haunted') || text.includes('zombie') || text.includes('phantom')) return 'Horreur';
  if (text.includes('animation') || text.includes('cartoon') || text.includes('gulliver') || text.includes('sita')) return 'Animation';
  if (text.includes('sci-fi') || text.includes('science fiction') || text.includes('planet')) return 'Science-Fiction';
  if (text.includes('mystery') || text.includes('thriller') || text.includes('noir') || text.includes('crime') || text.includes('stranger')) return 'Thriller';
  if (text.includes('adventure') || text.includes('western') || text.includes('tarzan') || text.includes('jungle')) return 'Aventure';
  if (text.includes('drama')) return 'Drame';
  return 'Action';
};

const normalizeArchiveDoc = (doc) => {
  const id = doc.identifier;
  const rawTitle = Array.isArray(doc.title) ? doc.title[0] : doc.title;
  const rawYear = Array.isArray(doc.year) ? doc.year[0] : doc.year;
  const rawRating = Number(doc.avg_rating);
  const voteAverage = !isNaN(rawRating) && rawRating > 0
    ? Number(Math.min(9.6, Math.max(5.5, rawRating * 2)).toFixed(1))
    : 7.4;

  const genre = inferGenre(doc.subject);
  const cleanOverview = stripHtml(doc.description);

  return {
    id: `ia-${id}`,
    archiveId: id,
    isArchive: true,
    title: rawTitle || id,
    original_title: rawTitle || id,
    overview:
      cleanOverview ||
      `Classique du cinéma issu de la collection Feature Films d'Internet Archive (${rawYear || 'Domaine Public'}). Visionnable gratuitement en intégralité avec son aperçu.`,
    release_date: rawYear ? String(rawYear) : 'Classique',
    vote_average: voteAverage,
    vote_count: Number(doc.downloads) || 1000,
    genre,
    genres: [genre, 'Domaine Public'],
    duration: 'Film complet',
    director: Array.isArray(doc.creator) ? doc.creator[0] : doc.creator || 'Archives du Cinéma',
    cast: ['Distribution originale'],
    poster_path: `${ARCHIVE_IMG_URL}/${id}`,
    backdrop_path: `${ARCHIVE_IMG_URL}/${id}`,
    embed_url: `${ARCHIVE_EMBED_URL}/${id}`,
    trailer_url: ARCHIVE_TRAILERS[id] || `${ARCHIVE_EMBED_URL}/${id}?start=30&end=120`,
    hasOfficialTrailer: Boolean(ARCHIVE_TRAILERS[id]),
    archive_url: `https://archive.org/details/${id}`,
    license_url: Array.isArray(doc.licenseurl) ? doc.licenseurl[0] : doc.licenseurl || 'https://creativecommons.org/publicdomain/mark/1.0/',
    quality: 'Film Complet'
  };
};

const ARCHIVE_CACHE_KEY = 'sinema_archive_popular_v1';
const ARCHIVE_CACHE_TTL_MS = 15 * 60 * 1000;
let memoryArchiveCache = null;

export const archiveApi = {
  /**
   * Récupère des films gratuits du domaine public depuis Internet Archive
   */
  async getPublicDomainMovies(rows = 16) {
    try {
      if (memoryArchiveCache && memoryArchiveCache.rows === rows && Date.now() - memoryArchiveCache.ts < ARCHIVE_CACHE_TTL_MS) {
        return memoryArchiveCache.data;
      }

      try {
        const cachedRaw = sessionStorage.getItem(ARCHIVE_CACHE_KEY);
        if (cachedRaw) {
          const parsed = JSON.parse(cachedRaw);
          if (parsed && parsed.rows === rows && Array.isArray(parsed.data) && Date.now() - parsed.ts < ARCHIVE_CACHE_TTL_MS) {
            memoryArchiveCache = parsed;
            return parsed.data;
          }
        }
      } catch {
        // Ignore sessionStorage access issues
      }

      const q = encodeURIComponent(
        'collection:feature_films AND mediatype:movies AND licenseurl:*publicdomain* AND format:MPEG4 AND -title:sex AND -subject:exploitation'
      );
      const url = `${ARCHIVE_SEARCH_URL}?q=${q}&fl[]=identifier,title,year,description,downloads,avg_rating,subject,licenseurl,creator&sort[]=downloads+desc&rows=${rows + 18}&output=json`;
      const response = await fetch(url);
      if (!response.ok) return [];

      const data = await response.json();
      const docs = (data.response?.docs || []).filter(isCleanItem);

      const seenTitles = new Set();
      const movies = [];
      for (const doc of docs) {
        const normalized = normalizeArchiveDoc(doc);
        const key = normalized.title.toLowerCase().trim();
        if (!seenTitles.has(key)) {
          seenTitles.add(key);
          movies.push(normalized);
        }
        if (movies.length >= rows) break;
      }

      const entry = { rows, ts: Date.now(), data: movies };
      memoryArchiveCache = entry;
      try {
        sessionStorage.setItem(ARCHIVE_CACHE_KEY, JSON.stringify(entry));
      } catch {
        // Ignore sessionStorage quota issues
      }
      return movies;
    } catch (err) {
      console.warn('[archiveApi.getPublicDomainMovies] Erreur réseau:', err);
      return [];
    }
  },

  /**
   * Recherche des films sur Internet Archive par mot-clé
   */
  async searchArchiveMovies(query, rows = 12) {
    if (!query || !query.trim()) return [];
    try {
      const safeQuery = query.trim().replace(/[()"]/g, '');
      const q = encodeURIComponent(
        `(title:(${safeQuery}) OR subject:(${safeQuery})) AND collection:feature_films AND mediatype:movies AND licenseurl:*publicdomain* AND format:MPEG4`
      );
      const url = `${ARCHIVE_SEARCH_URL}?q=${q}&fl[]=identifier,title,year,description,downloads,avg_rating,subject,licenseurl,creator&sort[]=downloads+desc&rows=${rows + 8}&output=json`;
      const response = await fetch(url);
      if (!response.ok) return [];

      const data = await response.json();
      return (data.response?.docs || [])
        .filter(isCleanItem)
        .slice(0, rows)
        .map(normalizeArchiveDoc);
    } catch (err) {
      console.warn('[archiveApi.searchArchiveMovies] Erreur:', err);
      return [];
    }
  },

  /**
   * Récupère les métadonnées complètes d'un film (/metadata/IDENTIFIER)
   */
  async getArchiveMovieDetails(idOrIdentifier) {
    const identifier = String(idOrIdentifier).replace(/^ia-/, '');
    try {
      const response = await fetch(`${ARCHIVE_METADATA_URL}/${encodeURIComponent(identifier)}`);
      if (!response.ok) return null;

      const data = await response.json();
      const meta = data.metadata;
      if (!meta) return null;

      const files = Array.isArray(data.files) ? data.files : [];
      const mp4File = files.find(
        (f) => f.name && f.name.toLowerCase().endsWith('.mp4') && !f.name.includes('_512kb')
      ) || files.find((f) => f.name && f.name.toLowerCase().endsWith('.mp4'));

      const runtimeMin = mp4File?.length ? Math.round(Number(mp4File.length) / 60) : null;
      const durationStr = runtimeMin && !isNaN(runtimeMin)
        ? `${Math.floor(runtimeMin / 60)}h ${runtimeMin % 60}m`
        : 'Film complet';

      const thumbFiles = files
        .filter((f) => f.name && f.name.toLowerCase().endsWith('.jpg') && (f.format === 'Thumbnail' || f.name.includes('.thumbs/')))
        .slice(0, 8)
        .map((f) => `${ARCHIVE_DOWNLOAD_URL}/${identifier}/${encodeURI(f.name)}`);

      const base = normalizeArchiveDoc({
        identifier: meta.identifier || identifier,
        title: meta.title,
        year: meta.year || meta.date,
        description: meta.description,
        subject: meta.subject,
        licenseurl: meta.licenseurl,
        creator: meta.director || meta.creator
      });

      return {
        ...base,
        duration: durationStr,
        download_url: mp4File ? `${ARCHIVE_DOWNLOAD_URL}/${identifier}/${encodeURIComponent(mp4File.name)}` : null,
        gallery: thumbFiles.length > 0 ? thumbFiles : undefined,
        quality: 'Film Complet'
      };
    } catch (err) {
      console.warn('[archiveApi.getArchiveMovieDetails] Erreur:', err);
      return null;
    }
  }
};
