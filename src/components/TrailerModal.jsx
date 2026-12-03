import React, { useState, useEffect, useRef } from 'react';
import { X, ArrowLeft, Play, Clapperboard, Maximize2, Minimize2, ExternalLink } from 'lucide-react';
import { archiveApi } from '../services/archiveApi';
import { getBingeMovieUrl } from '../services/bingeApi';
import { getLocalVideoRecord, isLocalVideoUrl, isDirectVideoUrl } from '../services/mediaStorage';

export default function TrailerModal({ movie, initialMode = 'auto', onClose }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);

  const hasBingeStream = Boolean(movie?.tmdbId || movie?.imdbId);
  const hasSeparateModes = Boolean(movie?.isArchive || hasBingeStream);
  const hasLocalOrDirectVideo = Boolean(
    movie?.isLocalVideo || isLocalVideoUrl(movie?.trailer_url) || isDirectVideoUrl(movie?.trailer_url)
  );
  const isWatchable = Boolean(hasSeparateModes || hasLocalOrDirectVideo);
  const resolvedDefaultMode = initialMode === 'auto' ? (isWatchable ? 'movie' : 'trailer') : initialMode;

  const [playerMode, setPlayerMode] = useState(resolvedDefaultMode);
  const [resolvedMovie, setResolvedMovie] = useState(movie);
  const [localVideoBlobUrl, setLocalVideoBlobUrl] = useState(null);
  const [loadingStream, setLoadingStream] = useState(false);
  const [streamError, setStreamError] = useState(false);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);

  useEffect(() => {
    setPlayerMode(initialMode === 'auto' ? (isWatchable ? 'movie' : 'trailer') : initialMode);
    setResolvedMovie(movie);
    setStreamError(false);

    if (movie?.isArchive && !movie?.download_url && movie?.archiveId) {
      setLoadingStream(true);
      archiveApi
        .getArchiveMovieDetails(movie.archiveId)
        .then((details) => {
          if (details) {
            setResolvedMovie((prev) => ({
              ...prev,
              ...details,
              trailer_url: prev?.hasOfficialTrailer ? prev.trailer_url : details.trailer_url
            }));
          }
        })
        .finally(() => setLoadingStream(false));
    }
  }, [movie, initialMode, isWatchable]);

  useEffect(() => {
    let activeUrl = null;
    let cancelled = false;
    const videoRefUrl = movie?.trailer_url;

    if (!isLocalVideoUrl(videoRefUrl)) {
      setLocalVideoBlobUrl(null);
      return;
    }

    setLoadingStream(true);
    getLocalVideoRecord(videoRefUrl)
      .then((record) => {
        if (cancelled) {
          if (record?.blobUrl) URL.revokeObjectURL(record.blobUrl);
          return;
        }
        if (record?.blobUrl) {
          activeUrl = record.blobUrl;
          setLocalVideoBlobUrl(record.blobUrl);
        } else {
          setStreamError(true);
        }
      })
      .catch(() => {
        if (!cancelled) setStreamError(true);
      })
      .finally(() => {
        if (!cancelled) setLoadingStream(false);
      });

    return () => {
      cancelled = true;
      if (activeUrl) URL.revokeObjectURL(activeUrl);
    };
  }, [movie?.trailer_url]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        onClose();
      }
    };
    const handleFullscreenChange = () => {
      setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);

  const toggleBrowserFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  if (!movie) return null;

  const activeMovie = resolvedMovie || movie;
  const isYouTubeUrl = (url) => Boolean(url && (url.includes('youtube.com') || url.includes('youtu.be')));

  const bingeSrc = getBingeMovieUrl(activeMovie.tmdbId || activeMovie.imdbId);
  const useBingePlayer = playerMode === 'movie' && Boolean(bingeSrc);

  const directLocalOrMp4Src = localVideoBlobUrl
    || (isDirectVideoUrl(activeMovie.trailer_url) ? activeMovie.trailer_url : null);

  const useDirectArchiveMp4 =
    !useBingePlayer &&
    !directLocalOrMp4Src &&
    Boolean(activeMovie.isArchive && activeMovie.download_url) &&
    !streamError &&
    (playerMode === 'movie' || !activeMovie.hasOfficialTrailer);

  const nativeVideoSrc = directLocalOrMp4Src || (useDirectArchiveMp4 ? activeMovie.download_url : null);

  let iframeSrc = null;
  if (useBingePlayer) {
    iframeSrc = bingeSrc;
  } else if (!nativeVideoSrc && !isLocalVideoUrl(activeMovie.trailer_url)) {
    if (playerMode === 'movie' && activeMovie.embed_url) {
      iframeSrc = activeMovie.embed_url;
    } else if (activeMovie.trailer_url) {
      iframeSrc = isYouTubeUrl(activeMovie.trailer_url)
        ? `${activeMovie.trailer_url}?autoplay=1&rel=0&modestbranding=1`
        : activeMovie.trailer_url;
    } else if (activeMovie.embed_url) {
      iframeSrc = activeMovie.embed_url;
    }
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 w-screen h-screen bg-black flex flex-col overflow-hidden animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label={`Lecteur vidéo : ${activeMovie.title}`}
    >
      {/* Barre supérieure flottante style YouTube */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-gradient-to-b from-black/95 via-black/80 to-black/40 border-b border-[#AA514A]/20 z-20 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#D40B01] text-white text-xs font-semibold transition-all shrink-0"
            title="Quitter le lecteur (Échap)"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Quitter</span>
          </button>

          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-white truncate">
              {activeMovie.title}
            </h3>
            <p className="text-[11px] text-[#FBD58A] truncate">
              {useBingePlayer
                ? 'Film complet HD / 4K • BingeAPI'
                : directLocalOrMp4Src
                  ? activeMovie.localVideoName
                    ? `Vidéo importée • ${activeMovie.localVideoName}`
                    : 'Vidéo personnelle importée'
                  : playerMode === 'movie' && activeMovie.isArchive
                    ? 'Film complet gratuit • Internet Archive'
                    : activeMovie.isArchive && !activeMovie.hasOfficialTrailer
                      ? 'Aperçu vidéo • Internet Archive'
                      : 'Bande-annonce officielle'}{' '}
              {activeMovie.release_date ? `(${activeMovie.release_date.split('-')[0]})` : ''}
            </p>
          </div>
        </div>

        {/* Contrôles à droite : Mode Film Complet / Bande-annonce + Plein écran + Fermer */}
        <div className="flex items-center gap-2 shrink-0">
          {hasSeparateModes && (
            <div className="flex items-center p-1 rounded-full bg-[#140C0F] border border-[#AA514A]/35">
              <button
                onClick={() => {
                  setStreamError(false);
                  setPlayerMode('movie');
                }}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  playerMode === 'movie'
                    ? 'bg-[#D40B01] text-white shadow'
                    : 'text-[#B89DA8] hover:text-white'
                }`}
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Film Complet</span>
              </button>
              <button
                onClick={() => setPlayerMode('trailer')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  playerMode === 'trailer'
                    ? 'bg-[#E49A1A] text-black shadow'
                    : 'text-[#B89DA8] hover:text-white'
                }`}
              >
                <Clapperboard className="w-3 h-3" />
                <span>Bande-annonce</span>
              </button>
            </div>
          )}

          {activeMovie.archive_url && (
            <a
              href={activeMovie.archive_url}
              target="_blank"
              rel="noopener noreferrer"
              title="Ouvrir sur Archive.org"
              className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#FBD58A] text-xs font-medium transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Archive.org</span>
            </a>
          )}

          <button
            onClick={toggleBrowserFullscreen}
            title={isBrowserFullscreen ? 'Quitter le plein écran' : 'Mode plein écran'}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Basculer en plein écran"
          >
            {isBrowserFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            onClick={onClose}
            title="Fermer le lecteur (Échap)"
            className="p-2 rounded-full bg-[#D40B01]/80 hover:bg-[#D40B01] text-white transition-colors"
            aria-label="Fermer le lecteur"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Zone vidéo plein écran */}
      <div className="relative flex-1 w-full h-full bg-black flex items-center justify-center overflow-hidden">
        {loadingStream ? (
          <div className="flex flex-col items-center gap-3 text-center px-6">
            <div className="w-12 h-12 rounded-full border-4 border-[#D40B01] border-t-transparent animate-spin" />
            <p className="text-sm font-semibold text-white">Chargement du flux vidéo...</p>
            <p className="text-xs text-[#B89DA8]">Préparation du lecteur SINEMA</p>
          </div>
        ) : nativeVideoSrc && !streamError ? (
          <video
            ref={videoRef}
            key={`${nativeVideoSrc}-${playerMode}`}
            src={nativeVideoSrc}
            poster={activeMovie.poster_path}
            controls
            autoPlay
            playsInline
            onLoadedMetadata={(e) => {
              if (!directLocalOrMp4Src && playerMode === 'trailer' && e.currentTarget.duration > 40) {
                e.currentTarget.currentTime = 30;
              }
            }}
            onError={() => setStreamError(true)}
            className="w-full h-full object-contain bg-black focus:outline-none"
          />
        ) : iframeSrc ? (
          <iframe
            key={`${activeMovie.id}-${playerMode}-${iframeSrc}`}
            src={iframeSrc}
            title={`Lecteur vidéo de ${activeMovie.title}`}
            width="100%"
            height="100%"
            frameBorder="0"
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : (
          <div className="text-center p-8">
            <p className="text-lg font-semibold text-white">Vidéo indisponible</p>
            <p className="text-xs text-[#B89DA8] mt-1">
              Aucune source vidéo n&apos;a pu être chargée pour « {activeMovie.title} ».
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
