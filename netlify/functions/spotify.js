// Netlify serverless function: netlify/functions/spotify.js
// Handles Spotify currently-playing and recently-played with refresh token flow & 30s cache

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const REFRESH_TOKEN = process.env.SPOTIFY_REFRESH_TOKEN;

const TOKEN_ENDPOINT = 'https://accounts.spotify.com/api/token';
const NOW_PLAYING_ENDPOINT = 'https://api.spotify.com/v1/me/player/currently-playing';
const RECENTLY_PLAYED_ENDPOINT = 'https://api.spotify.com/v1/me/player/recently-played?limit=1';

// In-memory cache for Netlify serverless container (survives warm executions)
let cachedResponse = null;
let lastFetchTime = 0;
const CACHE_TTL_MS = 30 * 1000; // 30 seconds

function extractAlbumArt(images) {
  if (!images || !images.length) return '';
  // Prefer ~300px image for optimal performance and crisp cover art
  const medium = images.find(img => img.height === 300 || img.width === 300);
  if (medium && medium.url) return medium.url;
  return images[1]?.url || images[0]?.url || '';
}

async function getAccessToken() {
  if (!CLIENT_ID || !CLIENT_SECRET || !REFRESH_TOKEN) {
    throw new Error('Missing Spotify credentials in environment variables.');
  }

  const basicAuth = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64');
  const params = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: REFRESH_TOKEN,
  });

  const res = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to refresh access token: ${res.status} ${errorText}`);
  }

  const data = await res.json();
  return data.access_token;
}

exports.handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
    'Cache-Control': 'public, max-age=30, s-maxage=30',
  };

  // Return cached result if still fresh
  const now = Date.now();
  if (cachedResponse && now - lastFetchTime < CACHE_TTL_MS) {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ ...cachedResponse, cached: true }),
    };
  }

  // Fallback data when credentials are not configured yet (e.g. during local dev or pre-setup)
  if (!CLIENT_ID || !CLIENT_SECRET || !REFRESH_TOKEN) {
    const mockData = {
      isPlaying: false,
      isFallback: true,
      trackName: 'Midnight City',
      artistName: 'M83',
      albumName: 'Hurry Up, We\'re Dreaming',
      albumArtUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=300&q=80',
      songUrl: 'https://open.spotify.com',
      playedAt: new Date().toISOString(),
      statusText: 'Last played (Sample)',
    };
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(mockData),
    };
  }

  try {
    const accessToken = await getAccessToken();

    // 1. Check currently playing
    const nowPlayingRes = await fetch(NOW_PLAYING_ENDPOINT, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (nowPlayingRes.status === 200) {
      const songData = await nowPlayingRes.json();
      if (songData && songData.item) {
        const payload = {
          isPlaying: Boolean(songData.is_playing),
          trackName: songData.item.name,
          artistName: songData.item.artists?.map((a) => a.name).join(', ') || 'Unknown Artist',
          albumName: songData.item.album?.name || '',
          albumArtUrl: extractAlbumArt(songData.item.album?.images),
          songUrl: songData.item.external_urls?.spotify || 'https://open.spotify.com',
          statusText: songData.is_playing ? 'Now playing' : 'Last played',
          progressMs: songData.progress_ms,
          durationMs: songData.item.duration_ms,
        };

        cachedResponse = payload;
        lastFetchTime = now;

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify(payload),
        };
      }
    }

    // 2. Fall back to recently played if nothing currently active (204 No Content or empty item)
    const recentlyPlayedRes = await fetch(RECENTLY_PLAYED_ENDPOINT, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (recentlyPlayedRes.status === 200) {
      const recentData = await recentlyPlayedRes.json();
      const recentTrack = recentData.items?.[0]?.track;

      if (recentTrack) {
        const payload = {
          isPlaying: false,
          trackName: recentTrack.name,
          artistName: recentTrack.artists?.map((a) => a.name).join(', ') || 'Unknown Artist',
          albumName: recentTrack.album?.name || '',
          albumArtUrl: extractAlbumArt(recentTrack.album?.images),
          songUrl: recentTrack.external_urls?.spotify || 'https://open.spotify.com',
          playedAt: recentData.items[0].played_at,
          statusText: 'Last played',
        };

        cachedResponse = payload;
        lastFetchTime = now;

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify(payload),
        };
      }
    }

    // Default clean response if no recent playback
    const idlePayload = {
      isPlaying: false,
      trackName: 'Offline',
      artistName: 'Andrew Yashua',
      albumName: '',
      albumArtUrl: '',
      songUrl: 'https://open.spotify.com',
      statusText: 'Offline',
    };
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(idlePayload),
    };
  } catch (error) {
    console.error('Spotify function error:', error.message);
    // Return clean fallback state so UI never breaks
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        isPlaying: false,
        isError: true,
        trackName: 'Midnight City',
        artistName: 'M83',
        albumArtUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=300&q=80',
        songUrl: 'https://open.spotify.com',
        statusText: 'Last played (Sample)',
      }),
    };
  }
};
