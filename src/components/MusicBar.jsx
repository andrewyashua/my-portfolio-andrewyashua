import React, { useState, useEffect, useCallback, useRef } from 'react';
import { FaSpotify, FaExternalLinkAlt } from 'react-icons/fa';

/**
 * <MusicBar />
 * Fixed top comic-style music bar with live Spotify telemetry, album artwork,
 * animated equalizer bars, and marquee title scrolling.
 */
const MusicBar = () => {
  const [data, setData] = useState({
    isPlaying: false,
    trackName: 'Midnight City',
    artistName: 'M83',
    albumArtUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=300&q=80',
    songUrl: 'https://open.spotify.com',
    statusText: 'Last played',
  });
  const timerRef = useRef(null);

  const fetchSpotify = useCallback(async () => {
    try {
      const res = await fetch('/.netlify/functions/spotify');
      if (res.ok) {
        const json = await res.json();
        if (json && json.trackName) {
          setData(json);
        }
      }
    } catch (e) {
      // Quiet fallback
    }
  }, []);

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

  return (
    <aside className="comic-fixed-music-bar" aria-label="Music Player Telemetry">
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
            href={data.songUrl || 'https://open.spotify.com'}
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

        {/* Desktop link pill */}
        <a
          href={data.songUrl || 'https://open.spotify.com'}
          target="_blank"
          rel="noopener noreferrer"
          className="cap comic-music-cta"
        >
          <FaSpotify className="comic-spotify-icon" />
          <span>SPOTIFY</span>
        </a>
      </div>

      {/* Jagged ripped paper bottom fringe */}
      <div className="comic-music-bar-torn-edge" aria-hidden="true" />
    </aside>
  );
};

export default MusicBar;
