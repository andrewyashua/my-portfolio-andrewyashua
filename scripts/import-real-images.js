const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT_DIR = path.join(__dirname, '..');
const SOURCE_DIR = path.join(ROOT_DIR, 'image');
const IMAGES_DIR = path.join(ROOT_DIR, 'public', 'images');
const PICTURES_DIR = path.join(ROOT_DIR, 'public', 'pictures');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

async function processImages() {
  console.log('--- Processing Real Images from image/ ---');

  // 1. hero-bg-hands
  const heroSource = path.join(SOURCE_DIR, 'hero-bg-hands.jpg.png');
  if (fs.existsSync(heroSource)) {
    console.log('Converting hero-bg-hands.jpg.png to JPG and WebP...');
    await sharp(heroSource)
      .jpeg({ quality: 92, chromaSubsampling: '4:4:4' })
      .toFile(path.join(IMAGES_DIR, 'hero-bg-hands.jpg'));
    await sharp(heroSource)
      .webp({ quality: 90 })
      .toFile(path.join(IMAGES_DIR, 'hero-bg-hands.webp'));
    console.log('✓ hero-bg-hands (.jpg & .webp) ready');
  } else {
    console.warn('hero-bg-hands.jpg.png not found');
  }

  // 2. banner-creation-wide
  const bannerSource = path.join(SOURCE_DIR, 'banner-creation-wide.jpg.png');
  if (fs.existsSync(bannerSource)) {
    console.log('Converting banner-creation-wide.jpg.png to JPG and WebP...');
    await sharp(bannerSource)
      .jpeg({ quality: 92, chromaSubsampling: '4:4:4' })
      .toFile(path.join(IMAGES_DIR, 'banner-creation-wide.jpg'));
    await sharp(bannerSource)
      .webp({ quality: 90 })
      .toFile(path.join(IMAGES_DIR, 'banner-creation-wide.webp'));
    console.log('✓ banner-creation-wide (.jpg & .webp) ready');
  } else {
    console.warn('banner-creation-wide.jpg.png not found');
  }

  // 3. about-portrait-owl
  const owlSource = path.join(SOURCE_DIR, 'about-portrait-owl.jpg.png');
  if (fs.existsSync(owlSource)) {
    console.log('Converting about-portrait-owl.jpg.png to JPG and WebP...');
    await sharp(owlSource)
      .jpeg({ quality: 92, chromaSubsampling: '4:4:4' })
      .toFile(path.join(IMAGES_DIR, 'about-portrait-owl.jpg'));
    await sharp(owlSource)
      .webp({ quality: 90 })
      .toFile(path.join(IMAGES_DIR, 'about-portrait-owl.webp'));
    console.log('✓ about-portrait-owl (.jpg & .webp) ready');
  } else {
    console.warn('about-portrait-owl.jpg.png not found');
  }

  // 4. portrait-original
  const originalSource = path.join(SOURCE_DIR, 'portrait-original.jpg.jpg');
  if (fs.existsSync(originalSource)) {
    console.log('Copying portrait-original.jpg.jpg to public/images and public/pictures...');
    await sharp(originalSource)
      .jpeg({ quality: 95 })
      .toFile(path.join(IMAGES_DIR, 'portrait-original.jpg'));
    // Also overwrite old pp2.jpeg as requested
    await sharp(originalSource)
      .jpeg({ quality: 95 })
      .toFile(path.join(PICTURES_DIR, 'pp2.jpeg'));
    console.log('✓ portrait-original.jpg & pictures/pp2.jpeg ready');
  } else {
    console.warn('portrait-original.jpg.jpg not found');
  }

  // 5. portrait-cutout
  const cutoutSource = path.join(SOURCE_DIR, 'portrait-cutout.png.png');
  if (fs.existsSync(cutoutSource)) {
    console.log('Processing transparent portrait-cutout.png.png to PNG and WebP...');
    await sharp(cutoutSource)
      .png({ compressionLevel: 8 })
      .toFile(path.join(IMAGES_DIR, 'portrait-cutout.png'));
    await sharp(cutoutSource)
      .webp({ quality: 90, alphaQuality: 100 })
      .toFile(path.join(IMAGES_DIR, 'portrait-cutout.webp'));
    // Also overwrite old profile.png
    await sharp(cutoutSource)
      .png({ compressionLevel: 8 })
      .toFile(path.join(PICTURES_DIR, 'profile.png'));
    console.log('✓ portrait-cutout (.png & .webp) & pictures/profile.png ready');
  } else {
    console.warn('portrait-cutout.png.png not found');
  }

  // 6. Generate og-image.jpg (1200x630) from the real hero-bg-hands.jpg
  console.log('Generating og-image.jpg (1200x630) from real fresco...');
  const heroJpg = path.join(IMAGES_DIR, 'hero-bg-hands.jpg');
  if (fs.existsSync(heroJpg)) {
    const resizedHeroBuffer = await sharp(heroJpg)
      .resize(1200, 630, { fit: 'cover', position: 'center' })
      .toBuffer();

    const ogOverlaySvg = Buffer.from(`
      <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0b0805" stop-opacity="0.88"/>
            <stop offset="50%" stop-color="#0b0805" stop-opacity="0.75"/>
            <stop offset="100%" stop-color="#0b0805" stop-opacity="0.94"/>
          </linearGradient>
        </defs>
        
        <!-- Dark gradient scrim -->
        <rect width="1200" height="630" fill="url(#bgGrad)"/>
        
        <!-- Framing Borders -->
        <rect x="30" y="30" width="1140" height="570" fill="none" stroke="#ff7a1a" stroke-opacity="0.3" stroke-width="1"/>
        <rect x="40" y="40" width="1120" height="550" fill="none" stroke="#261c14" stroke-width="1"/>
        
        <!-- Corner crosshairs -->
        <path d="M 25 30 L 35 30 M 30 25 L 30 35" stroke="#ff7a1a" stroke-width="2"/>
        <path d="M 1165 30 L 1175 30 M 1170 25 L 1170 35" stroke="#ff7a1a" stroke-width="2"/>
        <path d="M 25 600 L 35 600 M 30 595 L 30 605" stroke="#ff7a1a" stroke-width="2"/>
        <path d="M 1165 600 L 1175 600 M 1170 595 L 1170 605" stroke="#ff7a1a" stroke-width="2"/>

        <!-- Metadata Tag -->
        <text x="80" y="140" font-family="monospace" font-size="20" font-weight="bold" fill="#ff7a1a" letter-spacing="4">// ANDREW YASHUA // ARCHIVE 2026</text>
        
        <!-- Main Headline -->
        <text x="80" y="270" font-family="sans-serif" font-size="92" font-weight="900" fill="#f5efe6" letter-spacing="2">ANDREW YASHUA</text>
        
        <!-- Subheadline / Role -->
        <text x="80" y="360" font-family="sans-serif" font-size="44" font-weight="700" fill="#ff7a1a" letter-spacing="1">SOFTWARE DEVELOPER &amp; SOLO FOUNDER</text>
        
        <!-- Punchy Value Proposition -->
        <text x="80" y="440" font-family="sans-serif" font-size="28" font-weight="500" fill="#94887b">"I build apps people actually use."</text>
        
        <!-- Telemetry bar -->
        <text x="80" y="530" font-family="monospace" font-size="18" fill="#5e5449">BASED IN ABUJA, NIGERIA &#8226; CAMPLY &#8226; WIKISCRIBE &#8226; RAMPANT &#8226; VERIFI</text>
        <text x="1050" y="530" font-family="monospace" font-size="18" font-weight="bold" fill="#ff7a1a">STATUS: LIVE</text>
      </svg>
    `);

    await sharp(resizedHeroBuffer)
      .composite([{ input: ogOverlaySvg, blend: 'over' }])
      .jpeg({ quality: 92 })
      .toFile(path.join(IMAGES_DIR, 'og-image.jpg'));

    // Also write to public/og-image.jpg
    fs.copyFileSync(path.join(IMAGES_DIR, 'og-image.jpg'), path.join(PUBLIC_DIR, 'og-image.jpg'));
    console.log('✓ og-image.jpg (1200x630) generated successfully');
  }

  console.log('--- All images successfully imported and processed! ---');
}

processImages().catch(err => {
  console.error('Error processing images:', err);
  process.exit(1);
});
