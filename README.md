# Andrew Yashua — Portfolio & Systems Lab

> Personal portfolio and production showcase for **Andrew Yashua** — solo founder and software developer based in Abuja, Nigeria. Deployed at [andyashua.netlify.app](https://andyashua.netlify.app).

---

## ⚡ The Vibe & Stack
- **Aesthetic**: Dark, bold, confident, solo founder brutalism (`#0b0805` warm near-black background, `#ff7a1a` amber accent, off-white text, 1px borders, subtle noise grain overlay).
- **Typography**: Bebas Neue / Anton for headlines, Space Grotesk for body, JetBrains Mono for telemetry/labels.
- **Framework & Libraries**: React 19, Framer Motion, Lenis Smooth Scroll, React Icons, Netlify Serverless Functions.
- **Audio Telemetry**: Real-time Spotify integration with animated equalizer and 30s serverless caching.

---

## 🛠️ Spotify Web API Setup (Now Playing Widget)

The "Now Playing" telemetry in the footer and Journal header queries Spotify's `currently-playing` and `recently-played` endpoints via the Netlify serverless function at `netlify/functions/spotify.js`.

### 1. Create a Spotify Developer App
1. Go to the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and log in.
2. Click **Create app**.
   - **App name**: `Andrew Yashua Portfolio Telemetry`
   - **App description**: `Portfolio now-playing telemetry widget`
   - **Redirect URIs**: Add `http://127.0.0.1:8888/callback` (and optionally `http://localhost:3000/callback`)
3. Save the app, go to **Settings**, and copy your **Client ID** and **Client Secret**.

### 2. Generate your Refresh Token

#### Method A: Automatic (Recommended)
1. Add your Client ID and Client Secret to `.env`:
   ```bash
   SPOTIFY_CLIENT_ID=your_client_id_here
   SPOTIFY_CLIENT_SECRET=your_client_secret_here
   ```
2. Run the one-time helper script:
   ```bash
   npm run spotify:token
   # or: node get-spotify-token.js
   ```
3. Your browser will open Spotify's authorization page automatically. Click **Agree**.
4. The local callback server exchanges the code and prints your `SPOTIFY_REFRESH_TOKEN` directly in the terminal!

#### Method B: Manual via cURL
To obtain a persistent refresh token manually with permissions (`user-read-currently-playing` and `user-read-recently-played`):

1. Direct your browser to the following authorization URL (replace `YOUR_CLIENT_ID` with your actual Client ID):
   ```
   https://accounts.spotify.com/authorize?client_id=YOUR_CLIENT_ID&response_type=code&redirect_uri=http://localhost:3000/callback&scope=user-read-currently-playing%20user-read-recently-played
   ```
2. Log in and click **Agree**. Spotify will redirect you to:
   ```
   http://localhost:3000/callback?code=AQD...[AUTHORIZATION_CODE]...
   ```
3. Copy the `code` parameter value from the URL address bar.
4. Open your terminal and run the following curl request to exchange the code for your permanent refresh token (replace `CLIENT_ID`, `CLIENT_SECRET`, and `AUTHORIZATION_CODE`):
   ```bash
   curl -X POST https://accounts.spotify.com/api/token \
     -H "Content-Type: application/x-www-form-urlencoded" \
     -d "grant_type=authorization_code" \
     -d "code=AUTHORIZATION_CODE" \
     -d "redirect_uri=http://localhost:3000/callback" \
     -u "CLIENT_ID:CLIENT_SECRET"
   ```
5. The response JSON will contain `"refresh_token": "..."`. Save this token.

### 3. Set Environment Variables in Netlify
1. Log in to [Netlify Dashboard](https://app.netlify.com).
2. Select your site (`andyashua`).
3. Navigate to **Site configuration** &rarr; **Environment variables**.
4. Add the following 3 variables:
   - `SPOTIFY_CLIENT_ID` = `(Your Spotify Client ID)`
   - `SPOTIFY_CLIENT_SECRET` = `(Your Spotify Client Secret)`
   - `SPOTIFY_REFRESH_TOKEN` = `(Your Spotify Refresh Token)`
5. Trigger a new deploy.
*(Note: If environment variables are not set or during local development without credentials, the widget displays a graceful fallback track with no broken UI).*

---

## 📋 Manual Customization Checklist

Search the codebase for `TODO` to replace any placeholder content with your real links and assets:

- [ ] **Camply Screen Recording / Screenshot**:
  - Replace demo placeholder in `src/components/Projects.jsx` with your MP4 or high-res snapshot of the Camply feed.
- [ ] **RAMPANT, WikiScribe & Verifi URLs & Screenshots**:
  - Update `link` URLs and mockup captions in `src/components/Projects.jsx`.
- [ ] **Substack URL**:
  - Update `https://substack.com` in `src/components/Journal.jsx` and `src/components/Contact.jsx` with your exact publication link (e.g. `https://andyashua.substack.com`).
- [ ] **Cutout Captions**:
  - Customize the witty photo captions under FIG. 01 (`src/components/Hero.jsx`) and FIG. 02 (`src/components/About.jsx`).
- [ ] **Resume**:
  - Verify your PDF resume at `public/my-resume.pdf`.

---

## 🚀 Local Development & Build

```bash
# Install dependencies
npm install

# Start local development server
npm start

# Run production build
npm run build
```
