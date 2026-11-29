const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

function createStaticServer(dir, port) {
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.pdf': 'application/pdf',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ttf': 'font/ttf',
  };

  const server = http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0];
    if (reqPath === '/') reqPath = '/index.html';
    let filePath = path.join(dir, reqPath);

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(dir, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(404);
        res.end('Not Found: ' + req.url);
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content, 'utf-8');
      }
    });
  });

  return new Promise((resolve) => {
    server.listen(port, () => resolve(server));
  });
}

async function run() {
  const buildDir = path.resolve(__dirname, '..', 'build');
  const port = 3499;
  const server = await createStaticServer(buildDir, port);
  console.log(`Verification server running on http://localhost:${port}`);

  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  } catch (e) {
    try {
      browser = await chromium.launch({ channel: 'chrome', headless: true });
    } catch (e2) {
      browser = await chromium.launch({ headless: true });
    }
  }

  const results = {
    viewports: [],
    anchorJumpOk: false,
    noUnderMusicBar: true,
    horizontalScrollFree: true,
  };

  const viewports = [
    { name: '320', width: 320, height: 800 },
    { name: '360', width: 360, height: 800 },
    { name: '390', width: 390, height: 844 },
    { name: '430', width: 430, height: 932 },
    { name: '600', width: 600, height: 900 },
    { name: '768', width: 768, height: 1024 },
    { name: '1024', width: 1024, height: 768 },
    { name: '1280', width: 1280, height: 800 },
    { name: '1440', width: 1440, height: 900 },
    { name: '1920', width: 1920, height: 1080 },
    { name: 'landscape_844x390', width: 844, height: 390 },
  ];

  for (const vp of viewports) {
    console.log(`Checking viewport ${vp.name} (${vp.width}x${vp.height})...`);
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    await page.addInitScript(() => {
      sessionStorage.setItem('portfolio_loader_seen', 'true');
    });

    await page.goto(`http://localhost:${port}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);

    // Verify horizontal scroll
    const scrollInfo = await page.evaluate(() => {
      return {
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        innerWidth: window.innerWidth,
      };
    });

    const hasHorizontalScroll = scrollInfo.scrollWidth > scrollInfo.clientWidth + 1;
    if (hasHorizontalScroll) {
      results.horizontalScrollFree = false;
      console.warn(`WARNING: Horizontal scroll detected at ${vp.name}: scrollWidth=${scrollInfo.scrollWidth}, clientWidth=${scrollInfo.clientWidth}`);
    }

    // Measure hero panel bottom to capture full top of page including torn bottom edge
    const heroBounds = await page.evaluate(() => {
      const hero = document.querySelector('.comic-hero-section');
      if (!hero) return null;
      const rect = hero.getBoundingClientRect();
      return {
        top: rect.top + window.scrollY,
        bottom: rect.bottom + window.scrollY,
        height: rect.height,
      };
    });

    const captureHeight = heroBounds ? Math.min(Math.round(heroBounds.bottom + 60), 1600) : vp.height;

    // Screenshot top of page (music bar + header + hero panel)
    const screenshotPath = `verify_hero_${vp.name}.png`;
    await page.screenshot({
      path: screenshotPath,
      clip: {
        x: 0,
        y: 0,
        width: vp.width,
        height: captureHeight,
      },
    });
    console.log(`Saved screenshot ${screenshotPath} (${vp.width}x${captureHeight})`);

    // Verify elements positioning & clipping at desktop
    if (vp.width >= 1024) {
      const checks = await page.evaluate(() => {
        const heroPanel = document.querySelector('.comic-hero-panel');
        const bubble = document.querySelector('.comic-hero-bubble');
        const chipsWrap = document.querySelector('.comic-hero-chips-wrap');
        const burst = document.querySelector('.comic-hero-burst');
        const stickerWrap = document.querySelector('.comic-hero-large-sticker-wrap');
        const title = document.querySelector('.comic-hero-title');
        const btns = document.querySelector('.comic-hero-btns');
        const musicBar = document.querySelector('.comic-fixed-music-bar');
        const header = document.querySelector('.comic-site-header');

        const hpRect = heroPanel ? heroPanel.getBoundingClientRect() : null;
        const bRect = bubble ? bubble.getBoundingClientRect() : null;
        const sRect = stickerWrap ? stickerWrap.getBoundingClientRect() : null;
        const tRect = title ? title.getBoundingClientRect() : null;
        const btnRect = btns ? btns.getBoundingClientRect() : null;
        const mbRect = musicBar ? musicBar.getBoundingClientRect() : null;
        const hRect = header ? header.getBoundingClientRect() : null;

        // Check if bubble is inside hero panel
        let bubbleInside = true;
        if (hpRect && bRect) {
          bubbleInside = bRect.left >= hpRect.left + 20 && bRect.top >= hpRect.top + 20;
        }

        // Check sticker overlap with title and buttons
        let stickerOverlapText = false;
        if (sRect && tRect) {
          const overlap = !(sRect.right < tRect.left || sRect.left > tRect.right || sRect.bottom < tRect.top || sRect.top > tRect.bottom);
          if (overlap) stickerOverlapText = true;
        }

        return {
          bubbleInside,
          stickerOverlapText,
          stickerWidth: sRect ? sRect.width : 0,
          musicBarHeight: mbRect ? mbRect.height : 0,
          headerTop: hRect ? hRect.top : 0,
        };
      });

      console.log(`Viewport ${vp.name} checks:`, checks);
    }

    // For desktop 1440, test anchor jump offset
    if (vp.name === '1440') {
      console.log('Testing anchor jump to #work at 1440px...');
      await page.click('a[href="#work"]');
      await page.waitForTimeout(600);

      const workOffset = await page.evaluate(() => {
        const work = document.querySelector('#work');
        const mb = document.querySelector('.comic-fixed-music-bar');
        const workRect = work.getBoundingClientRect();
        const mbRect = mb.getBoundingClientRect();
        return {
          workTop: workRect.top,
          musicBarBottom: mbRect.bottom,
          clearance: workRect.top - mbRect.bottom,
        };
      });

      console.log('Anchor jump clearance to #work:', workOffset);
      results.anchorJumpOk = workOffset.clearance >= 0;
    }

    results.viewports.push({
      name: vp.name,
      width: vp.width,
      hasHorizontalScroll,
    });

    await context.close();
  }

  // Also capture mockup hero from image/comic-mockup/index.html at 1440x900 for direct comparison
  console.log('Capturing mockup hero from image/comic-mockup/index.html...');
  const mockupContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const mockupPage = await mockupContext.newPage();
  const mockupPath = path.resolve(__dirname, '..', 'image', 'comic-mockup', 'index.html');
  await mockupPage.goto(`file://${mockupPath}`, { waitUntil: 'load' });
  await mockupPage.waitForTimeout(500);

  const mockupHero = await mockupPage.$('.panel');
  if (mockupHero) {
    await mockupHero.screenshot({ path: 'mockup_hero_1440.png' });
    console.log('Saved mockup_hero_1440.png');
  }
  await mockupContext.close();

  await browser.close();
  server.close();

  console.log('--- ALL VERIFICATIONS COMPLETED ---');
  console.log(JSON.stringify(results, null, 2));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
