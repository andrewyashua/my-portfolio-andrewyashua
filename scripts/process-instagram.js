const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT_DIR = path.join(__dirname, '..');
const SOURCE_IG_DIR = path.join(ROOT_DIR, 'image', 'instagram');
const TARGET_IG_DIR = path.join(ROOT_DIR, 'public', 'images', 'instagram');
const DATA_FILE = path.join(ROOT_DIR, 'src', 'data', 'instagram.json');

const PROFILE_URL = 'https://www.instagram.com/andr_vrse/';

async function processInstagram() {
  if (!fs.existsSync(TARGET_IG_DIR)) {
    fs.mkdirSync(TARGET_IG_DIR, { recursive: true });
  }

  // Check source files in image/instagram
  let sourceFiles = [];
  if (fs.existsSync(SOURCE_IG_DIR)) {
    sourceFiles = fs.readdirSync(SOURCE_IG_DIR)
      .filter(f => /\.(jpg|jpeg|png|webp|avif)$/i.test(f))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
  }

  console.log(`Found ${sourceFiles.length} file(s) in image/instagram/`);

  let currentData = [];
  if (fs.existsSync(DATA_FILE)) {
    try {
      currentData = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    } catch (e) {
      currentData = [];
    }
  }

  const updatedData = [];

  for (let i = 0; i < 9; i++) {
    const numStr = String(i + 1).padStart(2, '0');
    const targetJpgName = `ig-${numStr}.jpg`;
    const targetWebpName = `ig-${numStr}.webp`;
    const targetJpgPath = path.join(TARGET_IG_DIR, targetJpgName);
    const targetWebpPath = path.join(TARGET_IG_DIR, targetWebpName);

    const existingEntry = currentData[i] || {};
    let caption = existingEntry.caption || `Visual dispatch #${numStr} from Abuja lab.`;

    if (i < sourceFiles.length) {
      const srcFile = path.join(SOURCE_IG_DIR, sourceFiles[i]);
      console.log(`[${numStr}/09] Processing real photo: ${sourceFiles[i]} -> 1080x1080 square...`);

      // Center-crop to 1080x1080 square
      await sharp(srcFile)
        .resize(1080, 1080, {
          fit: 'cover',
          position: 'center'
        })
        .jpeg({ quality: 90, chromaSubsampling: '4:4:4' })
        .toFile(targetJpgPath);

      await sharp(srcFile)
        .resize(1080, 1080, {
          fit: 'cover',
          position: 'center'
        })
        .webp({ quality: 90 })
        .toFile(targetWebpPath);
    } else {
      console.log(`[${numStr}/09] No source photo in image/instagram/ (retaining placeholder)`);
    }

    updatedData.push({
      id: `ig-${numStr}`,
      image: `/images/instagram/${targetJpgName}`,
      url: PROFILE_URL, // TODO: Replace with direct post URL when provided
      caption: caption
    });
  }

  fs.writeFileSync(DATA_FILE, JSON.stringify(updatedData, null, 2) + '\n', 'utf8');
  console.log('✓ Updated src/data/instagram.json with @andr_vrse URLs and tile mappings.');
}

processInstagram().catch(err => {
  console.error('Error processing Instagram grid:', err);
  process.exit(1);
});
