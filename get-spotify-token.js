const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const PORT = 8888;
const REDIRECT_URI = `http://127.0.0.1:${PORT}/callback`;
const SCOPES = 'user-read-currently-playing user-read-recently-played';

// Parse .env manually without external dependencies
function loadEnv() {
  const possiblePaths = [
    path.join(__dirname, '.env'),
    path.join(__dirname, '..', '.env'),
    path.join(process.cwd(), '.env'),
  ];

  let targetPath = null;
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      targetPath = p;
      break;
    }
  }

  if (!targetPath) {
    return {};
  }

  const lines = fs.readFileSync(targetPath, 'utf8').split('\n');
  const env = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx !== -1) {
      const key = trimmed.substring(0, idx).trim();
      const val = trimmed.substring(idx + 1).trim().replace(/^["']|["']$/g, '');
      env[key] = val;
    }
  }
  return env;
}

const env = loadEnv();
const CLIENT_ID = env.SPOTIFY_CLIENT_ID || process.env.SPOTIFY_CLIENT_ID;
const CLIENT_SECRET = env.SPOTIFY_CLIENT_SECRET || process.env.SPOTIFY_CLIENT_SECRET;

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.log('\n========================================================================');
  console.log('❌ MISSING CREDENTIALS IN .env');
  console.log('========================================================================');
  console.log('Please open your .env file and fill in:');
  console.log('  SPOTIFY_CLIENT_ID=your_client_id_here');
  console.log('  SPOTIFY_CLIENT_SECRET=your_client_secret_here');
  console.log('\nMake sure you added http://127.0.0.1:8888/callback to your Spotify App');
  console.log('Redirect URIs at https://developer.spotify.com/dashboard');
  console.log('========================================================================\n');
  process.exit(1);
}

// Build Spotify auth URL
const authParams = new URLSearchParams({
  client_id: CLIENT_ID,
  response_type: 'code',
  redirect_uri: REDIRECT_URI,
  scope: SCOPES,
});
const authUrl = `https://accounts.spotify.com/authorize?${authParams.toString()}`;

// Cross-platform open browser
function openBrowser(url) {
  const startCmd =
    process.platform === 'win32'
      ? `start "" "${url}"`
      : process.platform === 'darwin'
      ? `open "${url}"`
      : `xdg-open "${url}"`;

  exec(startCmd, (err) => {
    // If auto-open fails, URL is clearly printed in terminal
  });
}

// Start tiny local server
const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url, `http://127.0.0.1:${PORT}`);

  if (reqUrl.pathname === '/callback') {
    const code = reqUrl.searchParams.get('code');
    const error = reqUrl.searchParams.get('error');

    if (error) {
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`
        <div style="font-family:sans-serif;max-width:500px;margin:50px auto;text-align:center;color:#ef4444;">
          <h2>❌ Spotify Authorization Denied</h2>
          <p>${error}</p>
        </div>
      `);
      console.error(`\n❌ Authorization cancelled or denied: ${error}`);
      server.close();
      process.exit(1);
    }

    if (!code) {
      res.writeHead(400, { 'Content-Type': 'text/plain' });
      res.end('Missing code parameter');
      return;
    }

    // Exchange authorization code for refresh token
    try {
      const basicAuth = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64');
      const tokenParams = new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: REDIRECT_URI,
      });

      const tokenRes = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${basicAuth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: tokenParams.toString(),
      });

      if (!tokenRes.ok) {
        const errText = await tokenRes.text();
        throw new Error(`Spotify token error (${tokenRes.status}): ${errText}`);
      }

      const tokenData = await tokenRes.json();
      const refreshToken = tokenData.refresh_token;

      // Send confirmation to browser
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Spotify Token Success</title>
          <style>
            body {
              background: #0b0805;
              color: #f5efe6;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              display: flex;
              align-items: center;
              justify-content: center;
              height: 100vh;
              margin: 0;
            }
            .card {
              background: #18120c;
              border: 1px solid #3d2c1f;
              padding: 40px;
              border-radius: 4px;
              text-align: center;
              max-width: 480px;
              box-shadow: 0 10px 30px rgba(0,0,0,0.5);
            }
            h2 { color: #ff7a1a; margin-top: 0; }
            p { color: #94887b; line-height: 1.6; }
            .badge {
              display: inline-block;
              background: #1db954;
              color: #000;
              font-weight: bold;
              font-size: 12px;
              padding: 4px 12px;
              border-radius: 2px;
              margin-bottom: 16px;
              letter-spacing: 0.05em;
            }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="badge">&#10003; AUTHORIZED</div>
            <h2>Token Acquired!</h2>
            <p>Spotify credentials have been exchanged successfully.</p>
            <p style="color:#ff7a1a;font-weight:bold;">Switch back to your terminal to copy your SPOTIFY_REFRESH_TOKEN.</p>
            <p style="font-size:12px;color:#5e5449;">You can safely close this browser tab.</p>
          </div>
        </body>
        </html>
      `);

      console.log('\n========================================================================');
      console.log('🎉 SPOTIFY AUTHORIZATION SUCCESSFUL!');
      console.log('========================================================================');
      console.log('\nYOUR REFRESH TOKEN:\n');
      console.log(refreshToken);
      console.log('\n========================================================================');
      console.log('NEXT STEPS:');
      console.log('1. Add this token to your local .env file:');
      console.log(`   SPOTIFY_REFRESH_TOKEN=${refreshToken}`);
      console.log('\n2. Add the 3 variables to Netlify (Site configuration -> Environment variables):');
      console.log('   - SPOTIFY_CLIENT_ID');
      console.log('   - SPOTIFY_CLIENT_SECRET');
      console.log('   - SPOTIFY_REFRESH_TOKEN');
      console.log('========================================================================\n');

      setTimeout(() => {
        server.close();
        process.exit(0);
      }, 1000);
    } catch (exchangeErr) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end(`Error exchanging token: ${exchangeErr.message}`);
      console.error('\n❌ Error exchanging authorization code for tokens:', exchangeErr.message);
      server.close();
      process.exit(1);
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('\n========================================================================');
  console.log('🎵 SPOTIFY REFRESH TOKEN GENERATOR');
  console.log('========================================================================');
  console.log(`Local listener running at: ${REDIRECT_URI}`);
  console.log('\nAttempting to open Spotify authorization in your browser...');
  console.log('If your browser does not open automatically, copy and paste this URL:\n');
  console.log(authUrl);
  console.log('\nWaiting for callback from Spotify...\n');

  openBrowser(authUrl);
});
