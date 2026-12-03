import { useEffect } from 'react';

/**
 * Synchronise les variables CSS du footer avec le fond noir (#000000)
 * uniquement sur les pages (/recherche, /ajouter, /watchlist).
 */
export function useSlateTheme() {
  useEffect(() => {
    document.documentElement.style.setProperty('--footer-bg', '#000000');
    document.documentElement.style.setProperty('--footer-text', '#E2E8F0');
    document.documentElement.style.setProperty('--footer-border', 'rgba(255, 255, 255, 0.12)');

    return () => {
      document.documentElement.style.removeProperty('--footer-bg');
      document.documentElement.style.removeProperty('--footer-text');
      document.documentElement.style.removeProperty('--footer-border');
    };
  }, []);
}
