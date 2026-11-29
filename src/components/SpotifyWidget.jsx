import React, { useState, useEffect, useCallback, useRef } from 'react';
import { FaSpotify, FaExternalLinkAlt } from 'react-icons/fa';
import TornPaper from './TornPaper';

const SpotifyWidget = ({ variant = 'default' }) => {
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
    } catch (err) {
      // Quiet fail to fallback state
    }
  }, []);

  useEffect(() => {
    // Initial fetch
    fetchSpotify();

    // Polling every 35 seconds, pausing when hidden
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

  const isPlaying = data.isPlaying;

  if (variant === 'comic-bar') {
    return (
      <TornPaper
        seed="spotify-footer-bar"
        sides={['top', 'bottom']}
        amplitude={4}
        step={20}
        className="comic-spotify-torn-wrapper"
      >
        <div className="comic-spotify-bar">
          {data.albumArtUrl ? (
            <img
              src={data.albumArtUrl}
              alt={data.trackName}
              className="comic-footer-spotify-art"
            />
          ) : null}
          <div className="comic-eq-bars" aria-hidden="true">
            <span className="bar" style={{ background: 'var(--accent)' }} />
            <span className="bar" style={{ background: 'var(--accent)', animationDelay: '-0.4s' }} />
            <span className="bar" style={{ background: 'var(--accent)', animationDelay: '-0.7s' }} />
          </div>
          <span className="comic-spotify-label" style={{ color: 'var(--accent)' }}>
            {isPlaying ? 'Now playing' : 'Last played'}
          </span>
          <a
            href={data.songUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="comic-spotify-track truncate"
            title={`${data.trackName} by ${data.artistName}`}
          >
            {data.trackName} / {data.artistName}
          </a>
        </div>
      </TornPaper>
    );
  }

  if (variant === 'comic-chip') {
    return (
      <a
        href={data.songUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="nav comic-spotify-chip"
        style={{ boxShadow: '5px 5px 0 var(--accent)' }}
        title={`Spotify: ${data.trackName} by ${data.artistName}`}
      >
        <span className="comic-eq-bars" aria-hidden="true">
          <span className="bar" style={{ background: 'var(--accent)' }} />
          <span className="bar" style={{ background: 'var(--accent)', animationDelay: '-0.4s' }} />
          <span className="bar" style={{ background: 'var(--accent)', animationDelay: '-0.7s' }} />
        </span>
        <span className="truncate" style={{ maxWidth: '140px', fontSize: '15px' }}>{data.trackName}</span>
      </a>
    );
  }

  if (variant === 'compact') {
    return (
      <a
        href={data.songUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="spotify-compact-widget"
        title={`${data.statusText || (isPlaying ? 'Now Playing' : 'Last Played')}: ${data.trackName} by ${data.artistName}`}
      >
        <span className="spotify-icon-wrap" aria-hidden="true">
          <FaSpotify className={`spotify-icon ${isPlaying ? 'spin-subtle' : ''}`} />
        </span>
        <div className="spotify-compact-text">
          <span className="spotify-tag-small">
            {isPlaying ? (
              <span className="live-dot" />
            ) : null}
            {isPlaying ? 'PLAYING:' : 'RECENT:'}
          </span>
          <span className="spotify-compact-song font-mono truncate">
            {data.trackName} — {data.artistName}
          </span>
        </div>
        {isPlaying && (
          <div className="equalizer-bars" aria-hidden="true">
            <span className="eq-bar eq-1" />
            <span className="eq-bar eq-2" />
            <span className="eq-bar eq-3" />
          </div>
        )}
      </a>
    );
  }

  return (
    <div className={`spotify-card ${isPlaying ? 'is-playing' : 'is-idle'}`}>
      <div className="spotify-card-header">
        <div className="spotify-status-badge">
          <FaSpotify className="spotify-brand-icon" />
          <span className="font-mono">
            {isPlaying ? 'NOW STREAMING' : (data.statusText ? data.statusText.toUpperCase() : 'LAST PLAYED')}
          </span>
        </div>
        {isPlaying && (
          <div className="equalizer-bars" aria-label="Animated music equalizer">
            <span className="eq-bar eq-1" />
            <span className="eq-bar eq-2" />
            <span className="eq-bar eq-3" />
            <span className="eq-bar eq-4" />
          </div>
        )}
      </div>

      <div className="spotify-card-body">
        {data.albumArtUrl ? (
          <div className="spotify-album-cover">
            <img
              src={data.albumArtUrl}
              alt={data.trackName}
              loading="lazy"
              className="spotify-art-img"
            />
            {isPlaying && <div className="spotify-art-glow" />}
          </div>
        ) : (
          <div className="spotify-album-placeholder">
            <FaSpotify />
          </div>
        )}

        <div className="spotify-track-meta">
          <a
            href={data.songUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="spotify-track-title font-display"
          >
            {data.trackName}
            <FaExternalLinkAlt className="inline-icon" />
          </a>
          <p className="spotify-artist-name font-mono">{data.artistName}</p>
          {data.albumName && (
            <p className="spotify-album-name font-mono text-faint truncate">
              {data.albumName}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SpotifyWidget;
