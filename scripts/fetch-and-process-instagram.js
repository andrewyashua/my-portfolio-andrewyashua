const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT_DIR = path.join(__dirname, '..');
const SOURCE_DIR = path.join(ROOT_DIR, 'image', 'instagram');
const TARGET_DIR = path.join(ROOT_DIR, 'public', 'images', 'instagram');
const DATA_FILE = path.join(ROOT_DIR, 'src', 'data', 'instagram.json');

if (!fs.existsSync(SOURCE_DIR)) fs.mkdirSync(SOURCE_DIR, { recursive: true });
if (!fs.existsSync(TARGET_DIR)) fs.mkdirSync(TARGET_DIR, { recursive: true });

const POSTS = [
  {
    id: 'ig-01',
    url: 'https://www.instagram.com/andr_vrse/reel/Dek0snAI5xg/',
    type: 'reel',
    caption: 'locked in. 👨‍💻 #tech #coding #programming #setups [TODO: Edit caption]'
  },
  {
    id: 'ig-02',
    url: 'https://www.instagram.com/andr_vrse/p/DeXtgchiCXv/',
    type: 'carousel',
    caption: 'Visual dispatch // Abuja lab [TODO: Edit caption]'
  },
  {
    id: 'ig-03',
    url: 'https://www.instagram.com/andr_vrse/p/De4okntCOKu/',
    type: 'carousel',
    caption: '#RR // Focus & iteration [TODO: Edit caption]'
  },
  {
    id: 'ig-04',
    url: 'https://www.instagram.com/andr_vrse/p/DdZCQjpCJTw/',
    type: 'carousel',
    caption: 'Architecture & motion studies [TODO: Edit caption]'
  },
  {
    id: 'ig-05',
    url: 'https://www.instagram.com/andr_vrse/p/DbiHJGriPeV/',
    type: 'carousel',
    caption: 'No caption // Stillness before shipping [TODO: Edit caption]'
  }
];

async function fetchImageFromPost(url) {
  const r = await fetch(url, {
    headers: {
      'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
      'Accept': 'text/html,application/xhtml+xml'
    }
  });
  const html = await r.text();
  const match = html.match(/property="og:image"\s+content="([^"]+)"/i) || html.match(/content="([^"]+)"\s+property="og:image"/i);
  if (!match) throw new Error(`Could not find og:image in ${url}`);
  
  const imgUrl = match[1].replace(/&amp;/g, '&');
  const imgRes = await fetch(imgUrl);
  if (!imgRes.ok) throw new Error(`Failed to download image from ${imgUrl}`);
  return Buffer.from(await imgRes.arrayBuffer());
}

async function run() {
  console.log('--- Processing 5 Authentic Instagram Posts ---');
  
  const instagramData = [];

  for (let i = 0; i < POSTS.length; i++) {
    const post = POSTS[i];
    const numStr = String(i + 1).padStart(2, '0');
    console.log(`[${numStr}/05] Fetching ${post.url}...`);
    
    // Save original image to image/instagram/
    const originalPath = path.join(SOURCE_DIR, `post-${numStr}.jpg`);
    let imgBuffer;
    
    try {
      imgBuffer = await fetchImageFromPost(post.url);
      fs.writeFileSync(originalPath, imgBuffer);
      console.log(`  ✓ Original saved to image/instagram/post-${numStr}.jpg`);
    } catch (e) {
      console.warn(`  Could not fetch live: ${e.message}`);
      if (fs.existsSync(originalPath)) {
        imgBuffer = fs.readFileSync(originalPath);
      } else {
        throw e;
      }
    }

    // Center-crop to 1080x1080 square
    const jpgTarget = path.join(TARGET_DIR, `ig-${numStr}.jpg`);
    const webpTarget = path.join(TARGET_DIR, `ig-${numStr}.webp`);

    await sharp(imgBuffer)
      .resize(1080, 1080, {
        fit: 'cover',
        position: 'center'
      })
      .jpeg({ quality: 90, chromaSubsampling: '4:4:4' })
      .toFile(jpgTarget);

    await sharp(imgBuffer)
      .resize(1080, 1080, {
        fit: 'cover',
        position: 'center'
      })
      .webp({ quality: 90 })
      .toFile(webpTarget);

    console.log(`  ✓ Exported 1080x1080 square: ig-${numStr}.jpg & ig-${numStr}.webp`);

    instagramData.push({
      id: post.id,
      image: `/images/instagram/ig-${numStr}.jpg`,
      url: post.url,
      caption: post.caption,
      type: post.type
    });
  }

  // Remove unused placeholder tiles ig-06 to ig-09
  for (let i = 6; i <= 9; i++) {
    const numStr = String(i).padStart(2, '0');
    const oldJpg = path.join(TARGET_DIR, `ig-${numStr}.jpg`);
    const oldWebp = path.join(TARGET_DIR, `ig-${numStr}.webp`);
    if (fs.existsSync(oldJpg)) fs.unlinkSync(oldJpg);
    if (fs.existsSync(oldWebp)) fs.unlinkSync(oldWebp);
    console.log(`  ✓ Removed unused placeholder ig-${numStr}`);
  }

  // Write updated data
  fs.writeFileSync(DATA_FILE, JSON.stringify(instagramData, null, 2) + '\n', 'utf8');
  console.log('✓ Updated src/data/instagram.json with 5 posts.');
}

run().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
