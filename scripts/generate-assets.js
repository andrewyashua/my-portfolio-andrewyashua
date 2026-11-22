const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const IMAGES_DIR = path.join(__dirname, '..', 'public', 'images');
const IG_DIR = path.join(IMAGES_DIR, 'instagram');
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

if (!fs.existsSync(IMAGES_DIR)) fs.mkdirSync(IMAGES_DIR, { recursive: true });
if (!fs.existsSync(IG_DIR)) fs.mkdirSync(IG_DIR, { recursive: true });

async function generateFavicons() {
  const svgPath = path.join(IMAGES_DIR, 'favicon-source.svg');
  if (!fs.existsSync(svgPath)) {
    console.error('favicon-source.svg not found!');
    return;
  }
  const svgBuffer = fs.readFileSync(svgPath);

  // favicon-32.png
  await sharp(svgBuffer).resize(32, 32).png().toFile(path.join(PUBLIC_DIR, 'favicon-32.png'));
  await sharp(svgBuffer).resize(32, 32).png().toFile(path.join(IMAGES_DIR, 'favicon-32.png'));
  
  // favicon.ico (Sharp PNG at 32x32 is widely accepted as favicon.ico)
  await sharp(svgBuffer).resize(32, 32).png().toFile(path.join(PUBLIC_DIR, 'favicon.ico'));

  // apple-touch-icon.png (180x180)
  await sharp(svgBuffer).resize(180, 180).png().toFile(path.join(PUBLIC_DIR, 'apple-touch-icon.png'));
  await sharp(svgBuffer).resize(180, 180).png().toFile(path.join(IMAGES_DIR, 'apple-touch-icon.png'));

  // icon-192.png & icon-512.png
  await sharp(svgBuffer).resize(192, 192).png().toFile(path.join(PUBLIC_DIR, 'icon-192.png'));
  await sharp(svgBuffer).resize(192, 192).png().toFile(path.join(IMAGES_DIR, 'icon-192.png'));

  await sharp(svgBuffer).resize(512, 512).png().toFile(path.join(PUBLIC_DIR, 'icon-512.png'));
  await sharp(svgBuffer).resize(512, 512).png().toFile(path.join(IMAGES_DIR, 'icon-512.png'));

  console.log('✓ Favicons and icons generated successfully.');
}

async function generateFrescosAndPlaceholders() {
  // 1. hero-bg-hands.jpg (1920x1080)
  // Fresco style: dark warm cracked plaster texture, human hand reaching towards robot hand
  const heroHandsSvg = `
    <svg width="1920" height="1080" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="frescoLight" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stop-color="#2a1d13" />
          <stop offset="60%" stop-color="#140e09" />
          <stop offset="100%" stop-color="#0b0805" />
        </radialGradient>
        <radialGradient id="sparkGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ff7a1a" stop-opacity="0.9" />
          <stop offset="40%" stop-color="#ff9347" stop-opacity="0.4" />
          <stop offset="100%" stop-color="#ff7a1a" stop-opacity="0" />
        </radialGradient>
        <filter id="cracks">
          <feTurbulence type="turbulence" baseFrequency="0.03" numOctaves="4" result="turbulence"/>
          <feDisplacementMap in2="turbulence" in="SourceGraphic" scale="12" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>
      <rect width="1920" height="1080" fill="url(#frescoLight)" />
      
      <!-- Fresco cracked plaster texture lines -->
      <g stroke="#3a2718" stroke-width="2" fill="none" opacity="0.35" filter="url(#cracks)">
        <path d="M0,200 Q400,240 850,380 T1920,410" />
        <path d="M200,0 Q600,320 960,540 T1800,1080" />
        <path d="M100,800 Q700,600 1200,720 T1920,890" />
        <path d="M800,100 L950,520 L1100,1000" />
      </g>

      <!-- Left: Human Arm & Hand Silhouette (fresco stylized) -->
      <g fill="#1f1610" stroke="#ff7a1a" stroke-width="2" stroke-opacity="0.3">
        <path d="M-100,620 C250,580 550,520 840,490 C870,487 900,490 925,502 C935,507 945,510 955,512 C958,512 959,516 955,518 C935,524 910,530 880,535 C830,545 720,570 600,610 C450,660 100,740 -100,790 Z" />
        <path d="M840,490 C865,475 890,465 910,462" stroke="#ff7a1a" stroke-width="3" stroke-opacity="0.5" fill="none" />
      </g>

      <!-- Right: Cybernetic / Robot Arm & Hand (angular segmented geometric) -->
      <g fill="#15100b" stroke="#ff7a1a" stroke-width="2.5" stroke-opacity="0.6">
        <path d="M2020,440 C1700,460 1420,490 1140,510 C1090,514 1040,517 1005,515 C995,514 988,513 982,513 C978,513 977,509 982,507 C1005,498 1030,488 1070,478 C1150,458 1320,420 1520,380 C1750,340 1900,310 2020,290 Z" />
        <!-- Mechanical Joints -->
        <circle cx="1120" cy="510" r="14" fill="#2a1a0e" stroke="#ff7a1a" stroke-width="2" />
        <circle cx="1280" cy="485" r="18" fill="#2a1a0e" stroke="#ff7a1a" stroke-width="2" />
        <circle cx="1480" cy="455" r="24" fill="#2a1a0e" stroke="#ff7a1a" stroke-width="2" />
        <line x1="1005" y1="515" x2="1070" y2="478" stroke="#ff7a1a" stroke-width="3" stroke-dasharray="4,4" />
      </g>

      <!-- Center Gap Sparks & Energy Contact -->
      <circle cx="968" cy="512" r="70" fill="url(#sparkGlow)" />
      <circle cx="968" cy="512" r="6" fill="#ffffff" />
      <line x1="955" y1="515" x2="982" y2="510" stroke="#ff9347" stroke-width="3" />
      
      <!-- Subtle Classical Inscription Watermark -->
      <text x="960" y="980" font-family="'Space Grotesk', sans-serif" font-size="16" fill="#ff7a1a" opacity="0.25" text-anchor="middle" letter-spacing="12">
        CREATIO EX NIHILO // MAN &amp; MACHINE // ABUJA MMXXVI
      </text>
    </svg>
  `;

  const heroBuffer = Buffer.from(heroHandsSvg);
  await sharp(heroBuffer).jpeg({ quality: 90 }).toFile(path.join(IMAGES_DIR, 'hero-bg-hands.jpg'));
  await sharp(heroBuffer).webp({ quality: 88 }).toFile(path.join(IMAGES_DIR, 'hero-bg-hands.webp'));
  console.log('✓ hero-bg-hands.jpg & .webp generated.');

  // 2. banner-creation-wide.jpg (2400x900)
  // Full "Creation of Adam" style fresco with a Black man reaching toward a robot figure
  const creationWideSvg = `
    <svg width="2400" height="900" viewBox="0 0 2400 900" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="frescoSky" cx="50%" cy="50%" r="70%">
          <stop offset="0%" stop-color="#24170d" />
          <stop offset="50%" stop-color="#140e09" />
          <stop offset="100%" stop-color="#0b0805" />
        </radialGradient>
        <linearGradient id="cloudWash" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ff7a1a" stop-opacity="0.12" />
          <stop offset="100%" stop-color="#7c3aed" stop-opacity="0.05" />
        </linearGradient>
      </defs>
      <rect width="2400" height="900" fill="url(#frescoSky)" />
      <rect width="2400" height="900" fill="url(#cloudWash)" />

      <!-- Classical fresco arches in background -->
      <path d="M200,900 A500,500 0 0,1 1200,900" fill="none" stroke="#332114" stroke-width="4" stroke-dasharray="12,8" opacity="0.4" />
      <path d="M1200,900 A500,500 0 0,1 2200,900" fill="none" stroke="#332114" stroke-width="4" stroke-dasharray="12,8" opacity="0.4" />

      <!-- Left Silhouette: Black man reclining on earth reaching up/right -->
      <g fill="#16100b" stroke="#ff7a1a" stroke-width="2" stroke-opacity="0.4">
        <!-- Reclining body & torso -->
        <path d="M100,900 C300,820 450,750 550,650 C600,600 650,540 680,470 C720,490 780,510 820,540 C780,620 720,720 620,800 C520,860 300,900 100,900 Z" />
        <!-- Head with strong profile & durag crown silhouette -->
        <circle cx="670" cy="410" r="50" fill="#1c130c" stroke="#ff7a1a" stroke-width="2" />
        <path d="M640,430 C630,460 610,500 580,540" stroke="#7c3aed" stroke-width="3" stroke-opacity="0.6" fill="none" />
        <!-- Reaching arm -->
        <path d="M720,460 C850,440 980,410 1140,430" stroke="#ff7a1a" stroke-width="14" stroke-linecap="round" fill="none" />
        <circle cx="1150" cy="430" r="7" fill="#ff7a1a" />
      </g>

      <!-- Right Silhouette: Floating Machine / Robot intelligence figure reaching left -->
      <g fill="#120c07" stroke="#ff7a1a" stroke-width="2" stroke-opacity="0.5">
        <!-- Mantle / celestial geometry surrounding robot figure -->
        <ellipse cx="1850" cy="450" rx="420" ry="280" fill="none" stroke="#3d2615" stroke-width="3" stroke-dasharray="6,6" />
        <path d="M1500,520 C1650,380 1800,320 2050,350 C2180,400 2250,520 2200,650 C2100,750 1800,760 1600,680 Z" fill="#1a110a" opacity="0.8" />
        <!-- Robot torso & angular chassis -->
        <polygon points="1750,380 1850,380 1880,520 1720,520" fill="#24160d" stroke="#ff7a1a" stroke-width="3" />
        <!-- Reaching robotic arm -->
        <path d="M1720,440 C1560,435 1420,435 1250,430" stroke="#ff7a1a" stroke-width="12" stroke-linecap="round" fill="none" />
        <circle cx="1240" cy="430" r="7" fill="#ff7a1a" />
      </g>

      <!-- The Spark of Creation / Conception -->
      <circle cx="1195" cy="430" r="45" fill="#ff7a1a" opacity="0.85" filter="url(#cloudWash)" />
      <circle cx="1195" cy="430" r="8" fill="#ffffff" />
      <line x1="1150" y1="430" x2="1240" y2="430" stroke="#ffffff" stroke-width="2" />

      <!-- Fresco Caption Watermark -->
      <text x="1200" y="820" font-family="'Space Grotesk', sans-serif" font-size="20" fill="#f5efe6" opacity="0.6" text-anchor="middle" letter-spacing="8">
        HUMAN + MACHINE // I BUILD WITH BOTH
      </text>
    </svg>
  `;

  const bannerBuffer = Buffer.from(creationWideSvg);
  await sharp(bannerBuffer).jpeg({ quality: 90 }).toFile(path.join(IMAGES_DIR, 'banner-creation-wide.jpg'));
  await sharp(bannerBuffer).webp({ quality: 88 }).toFile(path.join(IMAGES_DIR, 'banner-creation-wide.webp'));
  console.log('✓ banner-creation-wide.jpg & .webp generated.');

  // 3. about-portrait-owl.jpg (800x1000)
  // Sepia portrait with a ghostly owl behind me (moody tone, not brightened)
  const owlPortraitSvg = `
    <svg width="800" height="1000" viewBox="0 0 800 1000" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="sepiaGlow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#3d2716" />
          <stop offset="70%" stop-color="#18100a" />
          <stop offset="100%" stop-color="#0b0805" />
        </radialGradient>
      </defs>
      <rect width="800" height="1000" fill="url(#sepiaGlow)" />

      <!-- Ghostly Giant Owl in Background (eyes glowing faintly) -->
      <g stroke="#ff7a1a" stroke-width="2" stroke-opacity="0.25" fill="none">
        <polygon points="260,160 340,280 290,300" fill="#24160d" opacity="0.4" />
        <polygon points="540,160 510,300 460,280" fill="#24160d" opacity="0.4" />
        <path d="M260,260 L400,320 L540,260 L500,420 L400,460 L300,420 Z" fill="#1b1108" opacity="0.6" />
        <circle cx="340" cy="350" r="50" stroke="#ff7a1a" stroke-width="4" stroke-opacity="0.4" />
        <circle cx="460" cy="350" r="50" stroke="#ff7a1a" stroke-width="4" stroke-opacity="0.4" />
        <circle cx="340" cy="350" r="14" fill="#ff7a1a" opacity="0.6" />
        <circle cx="460" cy="350" r="14" fill="#ff7a1a" opacity="0.6" />
        <polygon points="400,360 415,410 400,440 385,410" fill="#ff9347" opacity="0.5" />
      </g>

      <!-- Foreground Moody Silhouette: Andrew hands over face, purple durag -->
      <g fill="#120c07" stroke="#3d2716" stroke-width="2">
        <!-- Body / Shoulders -->
        <path d="M100,1000 C150,820 250,750 350,720 L450,720 C550,750 650,820 700,1000 Z" />
        <!-- Head silhouette -->
        <ellipse cx="400" cy="620" rx="120" ry="140" fill="#170f09" />
        <!-- Purple durag crown / cape drape -->
        <path d="M280,600 C300,500 500,500 520,600 C530,660 520,740 500,820 L470,880 L440,780 C410,750 390,750 360,780 L330,880 L300,820 Z" fill="#2d134d" stroke="#7c3aed" stroke-width="2" stroke-opacity="0.5" />
        <!-- Hands raised covering face (mystery pose) -->
        <path d="M310,670 C330,590 370,550 400,550 C430,550 470,590 490,670 C470,720 430,750 400,750 C370,750 330,720 310,670 Z" fill="#26170d" stroke="#ff7a1a" stroke-width="2" stroke-opacity="0.4" />
      </g>

      <text x="400" y="960" font-family="'JetBrains Mono', monospace" font-size="14" fill="#ff7a1a" opacity="0.4" text-anchor="middle" letter-spacing="4">
        FIG. 02 // SEPIA OWL PORTRAIT // ABUJA
      </text>
    </svg>
  `;

  const owlBuffer = Buffer.from(owlPortraitSvg);
  await sharp(owlBuffer).jpeg({ quality: 90 }).toFile(path.join(IMAGES_DIR, 'about-portrait-owl.jpg'));
  await sharp(owlBuffer).webp({ quality: 88 }).toFile(path.join(IMAGES_DIR, 'about-portrait-owl.webp'));
  console.log('✓ about-portrait-owl.jpg & .webp generated.');

  // 4. og-image.jpg (1200x630)
  const ogSvg = `
    <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="ogBg" cx="40%" cy="40%" r="70%">
          <stop offset="0%" stop-color="#2a1d13" />
          <stop offset="60%" stop-color="#140e09" />
          <stop offset="100%" stop-color="#0b0805" />
        </radialGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#ogBg)" />
      
      <!-- Subtle Grid -->
      <g stroke="#ff7a1a" stroke-width="1" opacity="0.08">
        <line x1="0" y1="100" x2="1200" y2="100" />
        <line x1="0" y1="200" x2="1200" y2="200" />
        <line x1="0" y1="300" x2="1200" y2="300" />
        <line x1="0" y1="400" x2="1200" y2="400" />
        <line x1="0" y1="500" x2="1200" y2="500" />
        <line x1="200" y1="0" x2="200" y2="630" />
        <line x1="400" y1="0" x2="400" y2="630" />
        <line x1="600" y1="0" x2="600" y2="630" />
        <line x1="800" y1="0" x2="800" y2="630" />
        <line x1="1000" y1="0" x2="1000" y2="630" />
      </g>

      <!-- Hands fresco silhouette background -->
      <g stroke="#ff7a1a" stroke-width="2.5" fill="none" opacity="0.35">
        <path d="M50,420 C250,380 450,320 600,290" />
        <circle cx="610" cy="290" r="12" fill="#ff7a1a" opacity="0.8" />
        <path d="M1150,220 C980,240 820,270 650,290" />
        <circle cx="640" cy="290" r="12" fill="#ff7a1a" opacity="0.8" />
      </g>

      <!-- Heading -->
      <text x="80" y="160" font-family="'JetBrains Mono', monospace" font-size="20" fill="#ff7a1a" letter-spacing="4">
        // SOLO FOUNDER &amp; SOFTWARE DEVELOPER
      </text>
      <text x="80" y="270" font-family="'Bebas Neue', 'Anton', sans-serif" font-size="108" fill="#f5efe6" letter-spacing="4">
        ANDREW YASHUA
      </text>
      <text x="80" y="340" font-family="'Space Grotesk', sans-serif" font-size="28" fill="#94887b">
        I build apps people <tspan fill="#ff7a1a" font-style="italic">actually</tspan> use.
      </text>

      <!-- Bottom telemetry badge bar -->
      <rect x="80" y="480" width="1040" height="70" fill="#120d09" stroke="#261c14" rx="2" />
      <text x="120" y="524" font-family="'JetBrains Mono', monospace" font-size="18" fill="#f5efe6">
        BUILDS: <tspan fill="#ff7a1a">CAMPLY</tspan> &#8226; <tspan fill="#ff7a1a">RAMPANT</tspan> &#8226; <tspan fill="#ff7a1a">WIKISCRIBE</tspan> &#8226; <tspan fill="#ff7a1a">VERIFI</tspan>
      </text>
      <text x="1080" y="524" font-family="'JetBrains Mono', monospace" font-size="18" fill="#94887b" text-anchor="end">
        ABUJA, NG [WAT]
      </text>
    </svg>
  `;

  const ogBuffer = Buffer.from(ogSvg);
  await sharp(ogBuffer).jpeg({ quality: 92 }).toFile(path.join(IMAGES_DIR, 'og-image.jpg'));
  await sharp(ogBuffer).jpeg({ quality: 92 }).toFile(path.join(PUBLIC_DIR, 'og-image.jpg'));
  console.log('✓ og-image.jpg generated (1200x630).');

  // 5. Project Card Placeholders: project-camply.jpg, project-rampant.jpg, project-wikiscribe.jpg, project-verifi.jpg
  const projects = [
    { id: 'camply', name: 'CAMPLY', sub: 'ANONYMOUS CAMPUS HUB // NIGERIA' },
    { id: 'rampant', name: 'RAMPANT', sub: 'STREETWEAR E-COMMERCE // CHECKOUT' },
    { id: 'wikiscribe', name: 'WIKISCRIBE', sub: 'AI CITATION VERIFICATION SUITE' },
    { id: 'verifi', name: 'VERIFI', sub: 'CROWDSOURCED SCAM BLACKLIST' },
  ];

  for (const p of projects) {
    const projSvg = `
      <svg width="1280" height="800" viewBox="0 0 1280 800" xmlns="http://www.w3.org/2000/svg">
        <rect width="1280" height="800" fill="#120d09" />
        <rect x="20" y="20" width="1240" height="760" fill="none" stroke="#261c14" stroke-width="2" />
        <circle cx="640" cy="400" r="260" fill="none" stroke="#ff7a1a" stroke-width="1" opacity="0.15" />
        <text x="640" y="380" font-family="'Bebas Neue', 'Anton', sans-serif" font-size="96" fill="#f5efe6" text-anchor="middle" letter-spacing="4">
          ${p.name}
        </text>
        <text x="640" y="440" font-family="'JetBrains Mono', monospace" font-size="22" fill="#ff7a1a" text-anchor="middle" letter-spacing="3">
          ${p.sub}
        </text>
        <rect x="520" y="500" width="240" height="40" fill="#ff7a1a" rx="2" />
        <text x="640" y="526" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="bold" fill="#0b0805" text-anchor="middle">
          TODO SCREENSHOT
        </text>
      </svg>
    `;
    const buf = Buffer.from(projSvg);
    await sharp(buf).jpeg({ quality: 88 }).toFile(path.join(IMAGES_DIR, `project-${p.id}.jpg`));
    await sharp(buf).webp({ quality: 85 }).toFile(path.join(IMAGES_DIR, `project-${p.id}.webp`));
  }
  console.log('✓ Project card images generated.');

  // 6. Instagram Tiles (ig-01.jpg ... ig-09.jpg)
  for (let i = 1; i <= 9; i++) {
    const numStr = String(i).padStart(2, '0');
    const igSvg = `
      <svg width="800" height="800" viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="igGrad${i}" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stop-color="#24180f" />
            <stop offset="100%" stop-color="#0c0805" />
          </radialGradient>
        </defs>
        <rect width="800" height="800" fill="url(#igGrad${i})" />
        <rect x="16" y="16" width="768" height="768" fill="none" stroke="#261c14" stroke-width="2" />
        
        <!-- Center Aesthetic Visual -->
        <circle cx="400" cy="370" r="140" fill="none" stroke="#ff7a1a" stroke-width="2" stroke-dasharray="8,6" opacity="0.4" />
        <text x="400" y="390" font-family="'Bebas Neue', 'Anton', sans-serif" font-size="72" fill="#f5efe6" text-anchor="middle" letter-spacing="3">
          IG // ${numStr}
        </text>
        <text x="400" y="440" font-family="'JetBrains Mono', monospace" font-size="16" fill="#ff7a1a" text-anchor="middle" letter-spacing="2">
          @ANDREWBLAQ_ ARCHIVE
        </text>

        <rect x="280" y="660" width="240" height="36" fill="#18120c" stroke="#3d2c1f" rx="2" />
        <text x="400" y="684" font-family="'JetBrains Mono', monospace" font-size="13" fill="#94887b" text-anchor="middle">
          TODO: REPLACE PHOTO
        </text>
      </svg>
    `;
    const buf = Buffer.from(igSvg);
    await sharp(buf).jpeg({ quality: 88 }).toFile(path.join(IG_DIR, `ig-${numStr}.jpg`));
    await sharp(buf).webp({ quality: 85 }).toFile(path.join(IG_DIR, `ig-${numStr}.webp`));
  }
  console.log('✓ Instagram tiles (ig-01..ig-09) generated.');
}

async function run() {
  await generateFavicons();
  await generateFrescosAndPlaceholders();
  console.log('All image assets created successfully.');
}

run().catch(console.error);
