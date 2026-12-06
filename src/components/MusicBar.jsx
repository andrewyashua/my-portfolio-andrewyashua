import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { FaSpotify, FaExternalLinkAlt } from 'react-icons/fa';
import { tornPolygon } from '../utils/tornPaper';
import { useVisitor } from '../context/VisitorContext';
import TornPaper from './TornPaper';
import { getAndyController } from '../andy';

/**
 * <MusicBar />
 * Fixed top comic-style music bar with live Spotify telemetry, album artwork,
 * animated equalizer bars, responsive breakpoints, and torn bottom edge.
 */
const DEFAULT_TRACK = {
  isPlaying: false,
  trackName: 'Midnight City',
  artistName: 'M83',
  albumArtUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=300&q=80',
  songUrl: 'https://open.spotify.com/track/1eyzqe2QqGZUmfcPZtrIyt',
  statusText: 'Last played',
};

const MusicBar = () => {
  const { displayName, clearVisitor, openPrompt, setLiveTrack, setLastTrackId } = useVisitor();
  const [data, setData] = useState(DEFAULT_TRACK);
  const [barWidth, setBarWidth] = useState(1440);
  const barRef = useRef(null);
  const timerRef = useRef(null);

  // Measure bar width for torn bottom edge clip-path
  useEffect(() => {
    const el = barRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    let timeoutId = null;
    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0) {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          setBarWidth(Math.round(entry.contentRect.width));
        }, 60);
      }
    });

    observer.observe(el);
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      observer.disconnect();
    };
  }, []);

  const tornClipPath = useMemo(() => {
    // Height is 60px max; tear only the bottom edge
    return tornPolygon('music-bar-torn', barWidth, 64, {
      sides: ['bottom'],
      amplitude: 5,
      step: 22,
    });
  }, [barWidth]);

  const fibreClipPath = useMemo(() => {
    return tornPolygon('music-bar-torn-fibre', barWidth, 68, {
      sides: ['bottom'],
      amplitude: 6,
      step: 19,
    });
  }, [barWidth]);

  const fetchSpotify = useCallback(async () => {
    const eng = getAndyController();
    if (eng) eng.busy(true);
    try {
      const res = await fetch('/.netlify/functions/spotify');
      if (res.ok) {
        const json = await res.json();
        if (json && json.trackName) {
          setData(json);
          const trackId = json.songUrl || `${json.trackName}::${json.artistName || ''}`;
          setLiveTrack({
            trackName: json.trackName,
            artistName: json.artistName,
            trackId,
            isPlaying: Boolean(json.isPlaying),
          });
          setLastTrackId(trackId);
        }
      }
    } catch (e) {
      // Quiet fallback to sample track on localhost or network error
    } finally {
      if (eng) eng.busy(false);
    }
  }, [setLastTrackId, setLiveTrack]);

  useEffect(() => {
    fetchSpotify();

    const startPolling = () => {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        if (!document.hidden) {
          fetchSpotify();
        }
      }, 35000);
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchSpotify();
        startPolling();
      } else {
        if (timerRef.current) clearInterval(timerRef.current);
      }
    };

    startPolling();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchSpotify]);

  const isPlaying = Boolean(data.isPlaying);
  const statusLabel = isPlaying ? 'NOW PLAYING' : 'LAST PLAYED';
  const songLink = data.songUrl || 'https://open.spotify.com';

  return (
    <aside
      ref={barRef}
      className="comic-fixed-music-bar"
      aria-label="Music Player Telemetry"
    >
      {/* 1. White fibre underlayer behind */}
      <div
        className="comic-music-bar-fibre"
        style={{ clipPath: fibreClipPath }}
        aria-hidden="true"
      />

      {/* 2. Paper surface clipped (backdrop only) */}
      <div
        className="comic-music-bar-surface"
        style={{ clipPath: tornClipPath }}
        aria-hidden="true"
      />

      {/* 3. Content unclipped on top */}
      <div className="comic-music-bar-content">
        {/* Full bar click target for mobile touch (< 640px) */}
        <a
          href={songLink}
          target="_blank"
          rel="noopener noreferrer"
          className="comic-music-mobile-overlay-link"
          aria-label={`Open ${data.trackName} by ${data.artistName} on Spotify`}
        />

        <div className="comic-music-bar-inner">
          {/* Album Cover with white sticker outline & slight tilt */}
          <div className="comic-music-cover-wrap">
            {data.albumArtUrl ? (
              <img
                src={data.albumArtUrl}
                alt={data.trackName ? `Album cover for ${data.trackName}` : 'Album cover'}
                className="comic-music-cover"
                loading="eager"
              />
            ) : (
              <div className="comic-music-cover-placeholder">
                <FaSpotify />
              </div>
            )}
            {isPlaying && <div className="comic-music-pulse-dot" title="Streaming Live" />}
          </div>

          {/* Status chip */}
          <div className="comic-music-badge">
            <span className="comic-music-badge-text">{statusLabel}</span>
            {/* Animated Equalizer bars */}
            <div className={`comic-music-eq ${isPlaying ? 'is-active' : 'is-idle'}`} aria-hidden="true">
              <span className="eq-bar eq-b1" />
              <span className="eq-bar eq-b2" />
              <span className="eq-bar eq-b3" />
            </div>
          </div>

          {/* Track Title & Artist marquee */}
          <div className="comic-music-track-meta">
            <a
              href={songLink}
              target="_blank"
              rel="noopener noreferrer"
              className="comic-music-link"
              title={`${data.trackName} by ${data.artistName} on Spotify`}
            >
              <span className="comic-music-marquee">
                <strong className="comic-music-title">{data.trackName}</strong>
                <span className="comic-music-sep">—</span>
                <span className="comic-music-artist">{data.artistName}</span>
              </span>
              <FaExternalLinkAlt className="comic-music-ext-icon" aria-hidden="true" />
            </a>
          </div>

          {/* Fixed-header Press Pass Badge ("GUEST: NAME [not you?]") */}
          <TornPaper
            seed="press-pass-fixed-top"
            sides={['top', 'bottom']}
            amplitude={3}
            step={16}
            className="comic-press-pass-torn comic-press-pass-topbar"
          >
            <div className="comic-press-pass-inner font-mono">
              <span className="comic-press-pass-label">
                GUEST: <strong className="visitor-name-upper">{displayName}</strong>
              </span>
              <button
                type="button"
                className="comic-press-pass-reset"
                onClick={(e) => {
                  e.stopPropagation();
                  clearVisitor();
                  openPrompt(e.currentTarget);
                }}
                aria-label={`Not ${displayName}? Change visitor name`}
              >
                not you?
              </button>
            </div>
          </TornPaper>

          {/* Desktop link pill (shows icon + text on desktop, icon only on tablet, hidden on mobile) */}
          <a
            href={songLink}
            target="_blank"
            rel="noopener noreferrer"
            className="cap comic-music-cta"
            aria-label="Open on Spotify"
          >
            <FaSpotify className="comic-spotify-icon" />
            <span className="comic-spotify-cta-text">SPOTIFY</span>
          </a>
        </div>
      </div>
    </aside>
  );
};

export default MusicBar;
