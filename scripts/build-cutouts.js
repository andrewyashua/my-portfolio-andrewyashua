const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function buildCutouts() {
  const inputDir = path.join(__dirname, '..', 'image', 'cutout');
  const outputDir = path.join(__dirname, '..', 'public', 'images', 'cutouts');
  const dataFile = path.join(__dirname, '..', 'src', 'data', 'cutouts.json');

  if (!fs.existsSync(inputDir)) {
    console.error(`Input directory not found: ${inputDir}`);
    process.exit(1);
  }

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const files = fs.readdirSync(inputDir).filter(f => !f.startsWith('.')).sort();
  console.log(`Found ${files.length} cutout files:`, files);

  const cutoutsData = [];
  const noAlphaFiles = [];

  const poseDescriptions = [
    'portrait-arms-crossed',
    'confident-stride',
    'thoughtful-look',
    'founder-pose',
    'action-stance',
    'mini-gesture',
    'expressive-reaction'
  ];

  for (let i = 0; i < files.length; i++) {
    const filename = files[i];
    const srcPath = path.join(inputDir, filename);
    const id = `cutout-${String(i + 1).padStart(2, '0')}`;

    console.log(`\nProcessing ${id} (${filename})...`);

    // Check metadata and alpha
    const initialMeta = await sharp(srcPath).metadata();
    if (!initialMeta.hasAlpha) {
      console.warn(`WARNING: ${filename} does NOT have an alpha channel!`);
      noAlphaFiles.push(filename);
    } else {
      console.log(`  Alpha channel verified for ${filename}`);
    }

    // 1. Trim transparent padding
    const trimmed = await sharp(srcPath)
      .trim()
      .toBuffer({ resolveWithObject: true });

    // 2. Resize to 1000px on long side
    const longSide = 1000;
    const isLandscape = trimmed.info.width >= trimmed.info.height;
    const targetW = isLandscape ? longSide : null;
    const targetH = isLandscape ? null : longSide;

    const resized = await sharp(trimmed.data)
      .resize(targetW, targetH, { fit: 'inside' })
      .png()
      .toBuffer({ resolveWithObject: true });

    // 3. Add padding around image so border doesn't clip
    const pad = 16;
    const padded = await sharp(resized.data)
      .extend({
        top: pad,
        bottom: pad,
        left: pad,
        right: pad,
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      })
      .png()
      .toBuffer({ resolveWithObject: true });

    // 4. Extract alpha, dilate with blur + threshold to create ~6px white sticker border
    const alphaChannel = await sharp(padded.data)
      .extractChannel(3)
      .toColourspace('b-w')
      .toBuffer();

    // Blur sigma ~ 3.5 spreads ~7px; threshold at 15 gives smooth solid ~6px dilation
    const dilatedAlpha = await sharp(alphaChannel)
      .blur(3.5)
      .threshold(15)
      .toColourspace('b-w')
      .toBuffer();

    // Solid white base
    const whiteBase = await sharp({
      create: {
        width: padded.info.width,
        height: padded.info.height,
        channels: 4,
        background: { r: 255, g: 255, b: 255, alpha: 1 }
      }
    })
      .joinChannel(dilatedAlpha)
      .png()
      .toBuffer();

    // Composite original padded image over white base
    const sticker1000 = await sharp(whiteBase)
      .composite([{ input: padded.data, blend: 'over' }])
      .png()
      .toBuffer({ resolveWithObject: true });

    const finalW = sticker1000.info.width;
    const finalH = sticker1000.info.height;

    // Export 1000px (desktop)
    const webp1000Path = path.join(outputDir, `${id}.webp`);
    const png1000Path = path.join(outputDir, `${id}.png`);
    await sharp(sticker1000.data).webp({ quality: 85, effort: 6 }).toFile(webp1000Path);
    await sharp(sticker1000.data).png({ compressionLevel: 9 }).toFile(png1000Path);

    // Export 500px (mobile)
    const scale500 = 500 / Math.max(finalW, finalH);
    const mobileW = Math.round(finalW * scale500);
    const mobileH = Math.round(finalH * scale500);

    const sticker500 = await sharp(sticker1000.data)
      .resize(mobileW, mobileH)
      .png()
      .toBuffer();

    const webp500Path = path.join(outputDir, `${id}-500w.webp`);
    const png500Path = path.join(outputDir, `${id}-500w.png`);
    await sharp(sticker500).webp({ quality: 80, effort: 6 }).toFile(webp500Path);
    await sharp(sticker500).png({ compressionLevel: 9 }).toFile(png500Path);

    const webpStat = fs.statSync(webp1000Path);
    const webp500Stat = fs.statSync(webp500Path);
    console.log(`  Saved ${id}: ${finalW}x${finalH} (1000w: ${(webpStat.size / 1024).toFixed(1)}KB, 500w: ${(webp500Stat.size / 1024).toFixed(1)}KB)`);

    cutoutsData.push({
      id,
      src: `/images/cutouts/${id}.webp`,
      srcFallback: `/images/cutouts/${id}.png`,
      srcSet: `/images/cutouts/${id}-500w.webp 500w, /images/cutouts/${id}.webp 1000w`,
      srcSetFallback: `/images/cutouts/${id}-500w.png 500w, /images/cutouts/${id}.png 1000w`,
      width: finalW,
      height: finalH,
      mobileWidth: mobileW,
      mobileHeight: mobileH,
      alt: `Andrew Yashua sticker ${id} (TODO: placeholder)`,
      pose: poseDescriptions[i] || `pose-${i + 1}`
    });
  }

  // Ensure src/data directory exists
  const srcDataDir = path.dirname(dataFile);
  if (!fs.existsSync(srcDataDir)) {
    fs.mkdirSync(srcDataDir, { recursive: true });
  }

  fs.writeFileSync(dataFile, JSON.stringify(cutoutsData, null, 2), 'utf8');
  console.log(`\nWrote metadata for ${cutoutsData.length} cutouts to ${dataFile}`);

  if (noAlphaFiles.length > 0) {
    console.warn(`Files without alpha channel: ${noAlphaFiles.join(', ')}`);
  } else {
    console.log('All cutout files have a verified alpha channel.');
  }

  return { total: cutoutsData.length, noAlphaFiles };
}

if (require.main === module) {
  buildCutouts().catch(err => {
    console.error('Build cutouts failed:', err);
    process.exit(1);
  });
}

module.exports = buildCutouts;
