/**
 * Service de gestion des médias importés depuis le PC :
 * - Images (affiches) : redimensionnées/optimisées en DataURL pour le stockage localStorage.
 * - Vidéos : stockées en Blob dans IndexedDB (supporte des fichiers volumineux sans saturer localStorage).
 */

const DB_NAME = 'sinema_media_db';
const DB_VERSION = 1;
const VIDEO_STORE = 'videos';
const IDB_PREFIX = 'idb://';

function openMediaDB() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error("IndexedDB n'est pas supporté par ce navigateur."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(VIDEO_STORE)) {
        db.createObjectStore(VIDEO_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Erreur ouverture IndexedDB'));
  });
}

export function isLocalVideoUrl(url) {
  return typeof url === 'string' && url.startsWith(IDB_PREFIX);
}

export function extractLocalVideoKey(urlOrKey) {
  if (!urlOrKey || typeof urlOrKey !== 'string') return null;
  return urlOrKey.startsWith(IDB_PREFIX) ? urlOrKey.slice(IDB_PREFIX.length) : urlOrKey;
}

export function isDirectVideoUrl(url) {
  if (!url || typeof url !== 'string') return false;
  if (url.startsWith('blob:') || url.startsWith('data:video/')) return true;
  const clean = url.split('?')[0].split('#')[0].toLowerCase();
  return /\.(mp4|webm|ogg|mov|m4v)$/.test(clean);
}

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 Mo';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} Mo`;
  return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
}

/**
 * Lit une image locale et l'optimise pour qu'elle reste légère dans localStorage.
 * @param {File} file
 * @returns {Promise<string>} DataURL de l'image
 */
export function readAndOptimizeImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Veuillez sélectionner un fichier image valide (JPG, PNG, WEBP...).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Impossible de lire le fichier image."));
    reader.onload = () => {
      const rawDataUrl = reader.result;
      const img = new window.Image();
      img.onload = () => {
        const MAX_WIDTH = 900;
        const MAX_HEIGHT = 1350;
        let { width, height } = img;

        const scale = Math.min(1, MAX_WIDTH / width, MAX_HEIGHT / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        try {
          const mimeType = file.type === 'image/png' && file.size < 250 * 1024 ? 'image/png' : 'image/jpeg';
          const optimized = canvas.toDataURL(mimeType, 0.85);
          resolve(optimized);
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Sauvegarde un fichier vidéo dans IndexedDB et retourne une référence idb://
 * @param {File} file
 * @returns {Promise<{ key: string, url: string, name: string, size: number, type: string }>}
 */
export async function saveLocalVideo(file) {
  if (!file || !file.type.startsWith('video/')) {
    throw new Error('Veuillez sélectionner un fichier vidéo valide (MP4, WebM, MOV...).');
  }

  const db = await openMediaDB();
  const key = `local-video-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  await new Promise((resolve, reject) => {
    const tx = db.transaction(VIDEO_STORE, 'readwrite');
    const store = tx.objectStore(VIDEO_STORE);
    store.put({
      id: key,
      blob: file,
      name: file.name,
      size: file.size,
      type: file.type,
      createdAt: new Date().toISOString(),
    });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Erreur sauvegarde vidéo'));
  });

  db.close();
  return {
    key,
    url: `${IDB_PREFIX}${key}`,
    name: file.name,
    size: file.size,
    type: file.type,
  };
}

/**
 * Récupère une vidéo stockée dans IndexedDB et crée une URL Blob lisible par <video>.
 * @param {string} urlOrKey
 * @returns {Promise<{ blobUrl: string, name: string, size: number, type: string } | null>}
 */
export async function getLocalVideoRecord(urlOrKey) {
  const key = extractLocalVideoKey(urlOrKey);
  if (!key) return null;

  const db = await openMediaDB();
  const record = await new Promise((resolve, reject) => {
    const tx = db.transaction(VIDEO_STORE, 'readonly');
    const store = tx.objectStore(VIDEO_STORE);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
  db.close();

  if (!record || !record.blob) return null;
  return {
    blobUrl: URL.createObjectURL(record.blob),
    name: record.name,
    size: record.size,
    type: record.type,
  };
}

/**
 * Supprime une vidéo locale stockée dans IndexedDB.
 * @param {string} urlOrKey
 */
export async function deleteLocalVideo(urlOrKey) {
  const key = extractLocalVideoKey(urlOrKey);
  if (!key) return;

  try {
    const db = await openMediaDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(VIDEO_STORE, 'readwrite');
      tx.objectStore(VIDEO_STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (err) {
    console.warn('[mediaStorage.deleteLocalVideo] Impossible de supprimer la vidéo locale:', err);
  }
}
