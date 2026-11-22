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

  // Only read real cutout files, ignore dotfiles, subdirectories or comic-mockup
  const files = fs
    .readdirSync(inputDir)
    .filter(f => !f.startsWith('.') && /\.(png|webp)$/i.test(f))
    .sort();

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

    // Verify alpha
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
    const pad = 20;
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

    const { width, height } = padded.info;

    // 4. Extract alpha, dilate with blur + threshold to create ~6px white sticker border
    const rawAlpha = await sharp(padded.data)
      .extractChannel(3)
      .blur(3.5)
      .threshold(10)
      .raw()
      .toBuffer();

    // 5. Build RGBA white silhouette mask (transparent where alpha == 0, pure white where dilated)
    const whiteSilhouette = Buffer.alloc(width * height * 4);
    for (let p = 0; p < width * height; p++) {
      whiteSilhouette[p * 4 + 0] = 255;
      whiteSilhouette[p * 4 + 1] = 255;
      whiteSilhouette[p * 4 + 2] = 255;
      whiteSilhouette[p * 4 + 3] = rawAlpha[p];
    }

    const whiteBase = await sharp(whiteSilhouette, {
      raw: { width, height, channels: 4 }
    })
      .png()
      .toBuffer();

    // Composite original padded image over white base
    const sticker1000 = await sharp(whiteBase)
      .composite([{ input: padded.data, blend: 'over' }])
      .png()
      .toBuffer({ resolveWithObject: true });

    const finalW = sticker1000.info.width;
    const finalH = sticker1000.info.height;

    // Verify 4 corners are 100% transparent
    const rawCheck = await sharp(sticker1000.data).raw().toBuffer({ resolveWithObject: true });
    const cornerAlphas = [
      rawCheck.data[0 * 4 + 3], // top-left
      rawCheck.data[(finalW - 1) * 4 + 3], // top-right
      rawCheck.data[((finalH - 1) * finalW) * 4 + 3], // bottom-left
      rawCheck.data[((finalH - 1) * finalW + (finalW - 1)) * 4 + 3] // bottom-right
    ];
    const allCornersTransparent = cornerAlphas.every(a => a === 0);
    if (!allCornersTransparent) {
      console.warn(`  WARNING: Not all corners transparent on ${id}! Alphas:`, cornerAlphas);
    } else {
      console.log(`  All 4 corners verified fully transparent.`);
    }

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
      alt: `Andrew Yashua sticker ${id}`,
      pose: poseDescriptions[i] || `pose-${i + 1}`
    });
  }

  // Create test composite over magenta for verification
  if (files.length > 0) {
    const testPath = path.join(outputDir, 'cutout-01.png');
    if (fs.existsSync(testPath)) {
      const meta = await sharp(testPath).metadata();
      await sharp({
        create: {
          width: meta.width,
          height: meta.height,
          channels: 3,
          background: { r: 255, g: 0, b: 255 }
        }
      })
        .composite([{ input: testPath, blend: 'over' }])
        .png()
        .toFile(path.join(outputDir, 'test-cutout-magenta.png'));
      console.log('Saved test composite over magenta to public/images/cutouts/test-cutout-magenta.png');
    }
  }

  fs.writeFileSync(dataFile, JSON.stringify(cutoutsData, null, 2), 'utf8');
  console.log(`\nWrote metadata for ${cutoutsData.length} cutouts to ${dataFile}`);

  return { total: cutoutsData.length, noAlphaFiles };
}

if (require.main === module) {
  buildCutouts().catch(err => {
    console.error('Build cutouts failed:', err);
    process.exit(1);
  });
}

module.exports = buildCutouts;
